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
export const createJobPosting = async (req, res) => {
  // Extract job details from the request body sent by the frontend form
  const { title, package: pkg, description, deadline, requirements } = req.body;
  const recruiterId = req.user.id; // Get recruiter ID

  // Basic validation for required fields
  if (!title || !pkg || !deadline || !description || !requirements) {
      return res.status(400).json({ message: 'Missing required fields: title, package, deadline, description, and requirements are needed.' });
  }

  try {
    // 1. Find the company ID associated with this recruiter
    const companyResult = await db.query(
      'SELECT id FROM companies WHERE recruiter_id = $1',
      [recruiterId]
    );
    if (companyResult.rows.length === 0) {
      return res.status(404).json({ message: 'Company not found for this recruiter. Cannot create job posting.' });
    }
    const companyId = companyResult.rows[0].id;

    // 2. Set the initial status to 'pending_approval' (Coordination with TPO)
    const status = 'pending_approval'; // New jobs must be approved by TPO

    // 3. Ensure requirements is stored as a PostgreSQL text array
    const reqArray = Array.isArray(requirements)
        ? requirements
        : (typeof requirements === 'string' ? requirements.split(',').map(s => s.trim()).filter(s => s) : []); // Handle comma-separated string or ensure empty array

    // 4. Insert the new job posting into the database
    const result = await db.query(`
      INSERT INTO job_postings
        (company_id, title, package, description, deadline, requirements, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING * -- Return the newly created job posting row
    `, [companyId, title, pkg, description, deadline, reqArray, status]);

    // Format the returned job to match the structure expected by the dashboard (including applicantCount)
    const newJob = {
        ...result.rows[0],
        applicantCount: 0 // New jobs always start with 0 applicants
    };

    // 5. Send success response with the new job data
    res.status(201).json({
      message: 'Job posting submitted successfully! Waiting for TPO approval.',
      job: newJob // Send the created job back to the frontend to update the list
    });
  } catch (error) {
    console.error('Create Job Posting Error:', error);
    res.status(500).json({ message: 'Server error creating job posting.', error: error.message });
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
export const updateApplicantStatus = async (req, res) => {
  const { appId } = req.params; // Get application ID from URL parameter (e.g., /api/recruiter/applicants/uuid-123/status)
  const { status } = req.body; // Get new status from request body (sent as JSON: { "status": "Shortlisted" })
  const recruiterId = req.user.id; // Get recruiter ID

  // Basic validation for the new status
  if (!status) {
    return res.status(400).json({ message: 'New status value is required in the request body.' });
  }
  // Optional: Add strict validation for allowed status values if needed
  const allowedStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview', 'Rejected', 'Selected', 'Offer Extended', 'Offer Accepted', 'Offer Declined', 'Withdrawn'];
  if (!allowedStatuses.includes(status)) {
     // Be careful with case sensitivity if needed
     return res.status(400).json({ message: `Invalid status value '${status}'. Allowed values are: ${allowedStatuses.join(', ')}.` });
  }

  try {
    // 1. Security Check: Verify the recruiter owns the job associated with this application
    const appCheck = await db.query(`
      SELECT a.id
      FROM job_applications a        -- *** Corrected table name ***
      JOIN job_postings jp ON a.job_id = jp.id
      JOIN companies c ON jp.company_id = c.id
      WHERE a.id = $1 AND c.recruiter_id = $2
    `, [appId, recruiterId]);

    // If no row, application doesn't exist or doesn't belong to this recruiter's company
    if (appCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden: You do not have permission to modify this application status.' });
    }

    // 2. Update the application status and the updated_at timestamp in the database
    const result = await db.query(
      `UPDATE job_applications
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`, // Return the full updated application row
      [status, appId]
    );

    // If update affected 0 rows (shouldn't happen due to the check above, but good practice)
    if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Application not found.' });
    }

    // 3. Send success response with the updated application data (frontend might use this)
    res.json({
      message: `Application status successfully updated to '${status}'.`, // Provide clear feedback
      application: result.rows[0] // Return the full updated application record
    });
  } catch (error) {
    console.error('Update Applicant Status Error:', error);
    res.status(500).json({ message: 'Server error updating application status.', error: error.message });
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

