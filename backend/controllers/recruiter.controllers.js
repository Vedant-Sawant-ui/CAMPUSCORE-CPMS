import db from '../config/db.js'; // Ensure this path correctly points to your database config
// import fs from 'fs'; // Uncomment if you want to add file cleanup on error

// ============================================
// RECRUITER DASHBOARD
// Fetches initial data: recruiter info, company, job postings with applicant counts.
// Corresponds to GET /api/recruiter/dashboard
// ============================================
export const getRecruiterDashboard = async (req, res) => {
  try {
    const recruiterId = req.user.id; // Get recruiter ID from authenticated user (set by 'protect' middleware)

    // 1. Get recruiter's associated company from the database
    const companyResult = await db.query(
      'SELECT * FROM companies WHERE recruiter_id = $1',
      [recruiterId]
    );

    // If no company found, it's an issue (recruiter should have one)
    if (companyResult.rows.length === 0) {
      // It's possible the recruiter's company hasn't been approved by TPO yet,
      // but they should still see a basic dashboard. Adjust logic if needed.
      // For now, let's return an error as the frontend expects company info.
      return res.status(404).json({ message: 'Company not found or not yet assigned for this recruiter.' });
    }
    const company = companyResult.rows[0]; // Get the company details

    // 2. Get all job postings created by this recruiter's company
    // Also count the number of applications for each job using the correct table name
    const jobsResult = await db.query(`
      SELECT
        jp.*,
        COUNT(DISTINCT a.id)::int as applicant_count -- Use ::int to ensure count is integer
      FROM job_postings jp
      LEFT JOIN job_applications a ON jp.id = a.job_id -- *** Corrected table name based on schema ***
      WHERE jp.company_id = $1
      GROUP BY jp.id
      ORDER BY jp.created_at DESC
    `, [company.id]);

    // 3. Fetch notifications (Placeholder - replace with actual DB query if needed)
    // Example: Fetch notifications targeted to this recruiter's user ID
    // const notificationResult = await db.query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10', [recruiterId]);
    const notifications = [
        { id: 1, message: "Example: 5 new applications for Software Engineer", read: false },
        { id: 2, message: "Example: Your 'Data Scientist' job posting approved by TPO.", read: true },
        // Add more mock notifications or implement DB query
    ]; // Using placeholder notifications for now

    // 4. Send the combined data back to the frontend
    res.json({
      recruiter: { // Basic info for the header
        name: req.user.full_name || company.name, // Fallback name if needed
        company: company.name,
        logo: company.name?.substring(0, 2).toUpperCase() || 'CO' // Generate logo initials
      },
      company: company, // Full company details if needed elsewhere
      jobPostings: jobsResult.rows.map(job => ({ // Format job data for the frontend
        id: job.id,
        title: job.title,
        package: job.package,
        deadline: job.deadline,
        status: job.status, // e.g., 'pending_approval', 'open', 'closed' (sent as is)
        requirements: job.requirements || [], // Ensure requirements is always an array
        applicantCount: job.applicant_count // Already calculated in the query
      })),
      notifications: notifications // Send fetched or placeholder notifications
    });
  } catch (error) {
    console.error('Recruiter Dashboard Error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data.', error: error.message });
  }
};

// ============================================
// CREATE JOB POSTING
// Handles POST requests to create a new job. Status set to 'pending_approval'.
// Corresponds to POST /api/recruiter/jobs
// ============================================
// ... existing imports

export const createJobPosting = async (req, res) => {
    // 1. Extract 'rounds' from the request body
    const { title, package: pkg, description, deadline, requirements, rounds } = req.body;
    const recruiterId = req.user.id;

    if (!title || !pkg || !deadline || !description || !requirements) {
        return res.status(400).json({ message: 'Missing required fields.' });
    }

    const client = await db.connect(); // Use a transaction client for safety
    try {
        await client.query('BEGIN');

        // 1. Get Company ID
        const companyResult = await client.query('SELECT id FROM companies WHERE recruiter_id = $1', [recruiterId]);
        if (companyResult.rows.length === 0) {
            throw new Error('Company not found for this recruiter.');
        }
        const companyId = companyResult.rows[0].id;

        // 2. Insert Job
        // Handle requirements (string or array)
        const reqArray = Array.isArray(requirements) ? requirements : requirements.split(',').map(r => r.trim());
        
        const jobQuery = `
            INSERT INTO job_postings (company_id, title, package, description, deadline, requirements, status, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, 'pending_approval', NOW())
            RETURNING id, title
        `;
        const jobRes = await client.query(jobQuery, [companyId, title, pkg, description, deadline, reqArray]);
        const newJobId = jobRes.rows[0].id;

        // 3. Insert Rounds (Timeline) - The Critical New Step
        if (rounds && Array.isArray(rounds) && rounds.length > 0) {
            for (let i = 0; i < rounds.length; i++) {
                const round = rounds[i];
                // Expected round object: { name: 'Aptitude', date: '2024-01-01', venue: 'Hall A' }
                await client.query(`
                    INSERT INTO recruitment_rounds (job_id, round_number, round_name, round_date, venue, status)
                    VALUES ($1, $2, $3, $4, $5, 'SCHEDULED')
                `, [newJobId, i + 1, round.name, round.date, round.venue]);
            }
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Job and Timeline created successfully!', jobId: newJobId });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Create Job Error:', error);
        res.status(500).json({ message: error.message || 'Server error creating job.' });
    } finally {
        client.release();
    }
};
// ============================================
// GET JOB APPLICANTS
// Fetches all applicants for a specific job owned by the recruiter.
// Corresponds to GET /api/recruiter/jobs/:jobId/applicants
// ============================================
export const getJobApplicants = async (req, res) => {
  const { jobId } = req.params; // Get job ID from the URL parameter (e.g., /api/recruiter/jobs/123/applicants)
  const recruiterId = req.user.id; // Get recruiter ID

  try {
    // 1. Security Check: Verify the recruiter owns this job posting
    const jobCheck = await db.query(`
      SELECT jp.id
      FROM job_postings jp
      JOIN companies c ON jp.company_id = c.id
      WHERE jp.id = $1 AND c.recruiter_id = $2
    `, [jobId, recruiterId]);

    // If no row is returned, the job doesn't exist or doesn't belong to this recruiter
    if (jobCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden: You do not have permission to view applicants for this job posting.' });
    }

    // 2. Fetch applicant details by joining users, student_profiles, and job_applications tables
    const query = `
      SELECT
        a.id as application_id,       -- The unique ID of the application itself
        a.status as application_status, -- The current status ('Applied', 'Shortlisted', etc.)
        u.id as student_user_id,      -- The user ID of the student
        u.full_name,                  -- Student's full name
        sp.gr_no,                     -- Student's GR number (corrected column name)
        sp.cgpa,                      -- Student's CGPA
        sp.skills,                    -- Student's skills (stored as text array)
        sp.resume_url                 -- URL path to the student's resume file
      FROM job_applications a          -- *** Corrected table name based on schema ***
      JOIN users u ON a.student_id = u.id -- Link application to user table
      JOIN student_profiles sp ON u.id = sp.user_id -- Link user to student profile table
      WHERE a.job_id = $1             -- Filter by the requested job ID
      ORDER BY a.applied_at DESC      -- Show the most recent applications first
    `;
    const result = await db.query(query, [jobId]);

    // 3. Format the data structure exactly as the frontend's ApplicantsView component expects
    const applicants = result.rows.map(row => ({
        id: row.application_id,       // Use application ID as the unique key in the React list
        studentUserId: row.student_user_id, // Keep user ID if needed, though frontend might not use it directly
        name: row.full_name,
        grId: row.gr_no,              // Match frontend prop name 'grId'
        cgpa: row.cgpa,
        skills: row.skills || [],     // Ensure skills is always an array, even if null in DB
        resumeUrl: row.resume_url,    // Pass the resume URL
        status: row.application_status // Pass the current application status
    }));

    // 4. Send the list of applicants back to the frontend
    res.json({ applicants });
  } catch (error) {
    console.error('Get Job Applicants Error:', error);
    res.status(500).json({ message: 'Server error fetching applicants.', error: error.message });
  }
};

// ============================================
// UPDATE APPLICANT STATUS
// Allows recruiter to change an application's status (e.g., 'Shortlisted', 'Rejected').
// Corresponds to PUT /api/recruiter/applicants/:appId/status
// ============================================
// ============================================
// UPDATE APPLICANT STATUS (Secure & Robust)
// PUT /api/recruiter/applicants/:appId/status
// ============================================
// ============================================
// UPDATE APPLICANT STATUS (Fix: Force UPPERCASE)
// ============================================
export const updateApplicantStatus = async (req, res) => {
    const { appId } = req.params;
    const { status } = req.body; 

    if (!status) {
        return res.status(400).json({ message: 'New status value is required.' });
    }

    // 1. STATUS MAPPING: Convert all inputs to Database Enum (UPPERCASE)
    const statusMap = {
        // Input (Frontend)        :   Output (Database Enum)
        'Shortlisted':             'SHORTLISTED',
        'SHORTLISTED':             'SHORTLISTED',
        
        'Rejected':                'REJECTED',
        'REJECTED':                'REJECTED',
        
        'Applied':                 'APPLIED',
        'APPLIED':                 'APPLIED',
        
        'Selected':                'OFFER_RECEIVED', // Map "Selected" to "OFFER_RECEIVED"
        'Offer Received':          'OFFER_RECEIVED',
        'OFFER_RECEIVED':          'OFFER_RECEIVED',

        'Interview':               'INTERVIEW_SCHEDULED',
        'Interview Scheduled':     'INTERVIEW_SCHEDULED',
        'INTERVIEW_SCHEDULED':     'INTERVIEW_SCHEDULED',
        
        'Offer Accepted':          'OFFER_ACCEPTED',
        'OFFER_ACCEPTED':          'OFFER_ACCEPTED',
        
        'Offer Declined':          'OFFER_REJECTED',
        'OFFER_REJECTED':          'OFFER_REJECTED',
        
        'Withdrawn':               'WITHDRAWN',
        'WITHDRAWN':               'WITHDRAWN'
    };

    // 2. Normalize: Look up the value. Default to .toUpperCase() if missing.
    const dbStatus = statusMap[status] || statusMap[status.toUpperCase()] || status.toUpperCase();

    try {
        // 3. Update Query
        const query = `
            UPDATE job_applications 
            SET status = $1::application_status_enum, updated_at = NOW()
            WHERE id = $2
            RETURNING *;
        `;
        
        // Use 'dbStatus' (UPPERCASE)
        const result = await db.query(query, [dbStatus, appId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Application not found." });
        }

        res.status(200).json({ 
            message: `Status updated to ${dbStatus}`, 
            application: result.rows[0] 
        });

    } catch (error) {
        console.error("Update Status Error:", error);
        
        if (error.code === '22P02') { 
            return res.status(400).json({ 
                message: `Database rejected status '${dbStatus}'. Allowed Enum values are: SHORTLISTED, REJECTED, APPLIED, OFFER_RECEIVED, etc.` 
            });
        }
        
        res.status(500).json({ message: "Server error updating status." });
    }
};

// ============================================
// UPLOAD PLACEMENT RESULT
// Handles file upload via multer, creates a record in placement_results for TPO approval.
// Corresponds to POST /api/recruiter/results/upload
// ============================================
export const uploadResult = async (req, res) => {
  const { jobId } = req.body; // Get jobId from the multipart/form-data body
  const file = req.file; // Get file details from multer middleware (contains filename, path, mimetype etc.)
  const recruiterId = req.user.id; // Get recruiter ID

  try {
    // 1. Check if multer successfully processed a file
    if (!file) {
      return res.status(400).json({ message: 'No results file was uploaded. Please attach a file.' });
    }
    // 2. Check if the associated jobId was provided in the form data
    if (!jobId) {
        // If file exists but jobId doesn't, remove the uploaded file to prevent orphans
        // try { fs.unlinkSync(file.path); } catch (e) { console.error("Error deleting orphaned upload:", e); }
        return res.status(400).json({ message: 'Job ID is required when uploading results. Please select the correct job drive.' });
    }

    // 3. Security Check: Verify the recruiter owns this job posting
     const jobCheck = await db.query(`
       SELECT jp.id, jp.status -- Also check status
       FROM job_postings jp
       JOIN companies c ON jp.company_id = c.id
       WHERE jp.id = $1 AND c.recruiter_id = $2
     `, [jobId, recruiterId]);

     if (jobCheck.rows.length === 0) {
       // try { fs.unlinkSync(file.path); } catch (e) { console.error("Error deleting unauthorized upload:", e); }
       return res.status(403).json({ message: 'Forbidden: You do not own this job posting.' });
     }
     // Optional: Add check to ensure job is 'closed' before allowing results upload
     // if (jobCheck.rows[0].status !== 'closed') {
     //    try { fs.unlinkSync(file.path); } catch (e) { console.error("Error deleting upload for non-closed job:", e); }
     //    return res.status(400).json({ message: 'Results can only be uploaded for concluded (closed) job drives.' });
     // }

    // 4. Construct the URL path where the file will be accessible via your static file server
    // This MUST match how you serve static files in your main server setup
    // Example: if uploads are served from '/uploads', the path is `/uploads/results/filename.pdf`
    const fileUrl = `/uploads/results/${file.filename}`; // This path gets stored in the DB

    // 5. Insert the result record into the placement_results table, status defaults to 'pending_approval'
    const result = await db.query(`
      INSERT INTO placement_results
        (job_id, recruiter_id, results_file_url, status, submitted_at, file_type) -- Include file_type
      VALUES ($1, $2, $3, 'pending_approval', NOW(), $4)
      RETURNING * -- Return the created record
    `, [jobId, recruiterId, fileUrl, file.mimetype || 'application/octet-stream']); // Store mimetype, fallback if undefined

    // 6. Send success response back to the frontend
    res.status(201).json({
      message: 'Placement results uploaded successfully! Waiting for TPO approval.',
      result: result.rows[0] // Return the created placement_results record
    });
  } catch (error) {
    console.error('Upload Result Error:', error);
    // Attempt to clean up the uploaded file if the database insert fails
    // if (file && file.path) { try { fs.unlinkSync(file.path); } catch (e) { console.error("Error deleting uploaded file after DB error:", e); } }
    res.status(500).json({ message: 'Server error uploading results file.', error: error.message });
  }
};

// ============================================
// CONCLUDE JOB DRIVE
// Marks a job posting's status as 'closed' and sets the is_concluded flag.
// Corresponds to PUT /api/recruiter/jobs/:jobId/conclude
// ============================================
export const concludeJobDrive = async (req, res) => {
  const { jobId } = req.params; // Get job ID from URL parameter (e.g., /api/recruiter/jobs/123/conclude)
  const recruiterId = req.user.id; // Get recruiter ID

  try {
    // 1. Security Check: Verify the recruiter owns this job posting
    const jobCheck = await db.query(`
      SELECT jp.id
      FROM job_postings jp
      JOIN companies c ON jp.company_id = c.id
      WHERE jp.id = $1 AND c.recruiter_id = $2
    `, [jobId, recruiterId]);

    if (jobCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden: You do not own this job posting.' });
    }

    // 2. Update the job posting status to 'closed' and set is_concluded to TRUE in the database
    const result = await db.query(
      `UPDATE job_postings
       SET status = 'closed', is_concluded = TRUE
       WHERE id = $1
       RETURNING *`, // Return the full updated job row
      [jobId]
    );

     // If update affected 0 rows (job not found, though check should prevent this)
     if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Job posting not found.' });
    }

    // 3. Recalculate applicant count to send the most up-to-date job data back
    const countResult = await db.query('SELECT COUNT(*)::int FROM job_applications WHERE job_id = $1', [jobId]); // *** Corrected table name ***
    const applicantCount = countResult.rows[0].count;

    // 4. Send success response with the updated job data
    res.json({
        message: 'Job drive concluded successfully.',
        job: {
            ...result.rows[0], // Spread the updated job details (including the 'closed' status)
            applicantCount: applicantCount // Include the latest applicant count
        }
    });
  } catch (error) {
    console.error('Conclude Job Drive Error:', error);
    res.status(500).json({ message: 'Server error concluding job drive.', error: error.message });
  }
};

