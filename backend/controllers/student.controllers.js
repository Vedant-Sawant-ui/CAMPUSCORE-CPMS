import db from "../config/db.js";

// GET Dashboard Stats
export const getStudentDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const appCount = await db.query('SELECT COUNT(*) FROM job_applications WHERE student_id = $1', [userId]);
        
        res.status(200).json({ 
            message: `Welcome, ${req.user.full_name}`,
            stats: {
                totalApplications: parseInt(appCount.rows[0].count)
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching dashboard" });
    }
};

// GET Applications
export const getStudentApplications = async (req, res) => {
    try {
        const studentId = req.user.id;
        const query = `
            SELECT ja.id, ja.status, ja.applied_at as applied_on,
                   jp.title, jp.id as job_id, c.name as company_name
            FROM job_applications ja
            JOIN job_postings jp ON ja.job_id = jp.id
            JOIN companies c ON jp.company_id = c.id
            WHERE ja.student_id = $1
            ORDER BY ja.applied_at DESC
        `;
        const result = await db.query(query, [studentId]);

        // Transform data to match Frontend expectations
        const applications = result.rows.map(row => ({
            id: row.id,
            job_id: row.job_id,
            status: row.status,
            applied_on: row.applied_on,
            job_postings: {
                title: row.title,
                companies: { name: row.company_name }
            }
        }));

        res.json(applications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error fetching applications" });
    }
};

// APPLY to Job
export const applyToJob = async (req, res) => {
    const { jobId } = req.params;
    const studentId = req.user.id;

    try {
        // 1. Check if already applied
        const check = await db.query('SELECT id FROM job_applications WHERE job_id = $1 AND student_id = $2', [jobId, studentId]);
        if (check.rows.length > 0) return res.status(400).json({ message: "You have already applied to this job." });

        // 2. Insert Application
        await db.query('INSERT INTO job_applications (job_id, student_id) VALUES ($1, $2)', [jobId, studentId]);
        
        res.status(201).json({ message: "Application submitted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error applying to job" });
    }
};

// UPDATE Profile
export const updateStudentProfile = async (req, res) => {
    const {
        full_name, middle_name, last_name, father_name, mother_name,
        dob, gender, nationality, differently_abled, category,
        phone, about_yourself, course, cgpa, skills, links
    } = req.body;
    
    const userId = req.user.id;

    try {
        await db.query('BEGIN');

        if (full_name) {
            await db.query('UPDATE users SET full_name = $1 WHERE id = $2', [full_name, userId]);
        }

        const profileQuery = `
            UPDATE student_profiles SET
                middle_name = $1, last_name = $2, father_name = $3, mother_name = $4,
                dob = $5, gender = $6, nationality = $7, differently_abled = $8, category = $9,
                phone = $10, about_yourself = $11, course = $12, cgpa = $13, skills = $14
            WHERE user_id = $15
        `;
        
        const profileValues = [
            middle_name, last_name, father_name, mother_name,
            dob || null, gender, nationality, differently_abled, category,
            phone, about_yourself, course, cgpa || null, skills,
            userId
        ];
        
        await db.query(profileQuery, profileValues);

        if (links) {
            const { portfolio_url, linkedin_url, github_url, other_url } = links;
            const linkCheck = await db.query('SELECT id FROM student_links WHERE student_id = $1', [userId]);

            if (linkCheck.rows.length > 0) {
                await db.query(`
                    UPDATE student_links SET
                        portfolio_url = $1, linkedin_url = $2, github_url = $3, other_url = $4, updated_at = NOW()
                    WHERE student_id = $5`,
                    [portfolio_url, linkedin_url, github_url, other_url, userId]
                );
            } else {
                await db.query(`
                    INSERT INTO student_links (student_id, portfolio_url, linkedin_url, github_url, other_url)
                    VALUES ($1, $2, $3, $4, $5)`,
                    [userId, portfolio_url, linkedin_url, github_url, other_url]
                );
            }
        }

        await db.query('COMMIT');
        res.json({ message: "Profile updated successfully" });

    } catch (error) {
        await db.query('ROLLBACK');
        console.error("Update Profile Error:", error);
        res.status(500).json({ message: "Error updating profile" });
    }
};

// ... existing imports and functions

// ============================================
// UPLOAD PHOTO (Saves path to DB)
// ============================================
export const uploadStudentPhoto = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.id;
    // Construct the URL that the frontend will use to access the file
    // Matches: app.use('/uploads', ...) in server.js
    const fileUrl = `/uploads/photos/${req.file.filename}`;

    try {
        await db.query(
            'UPDATE student_profiles SET profile_photo_url = $1 WHERE user_id = $2',
            [fileUrl, userId]
        );
        res.json({ message: 'Profile photo updated successfully', fileUrl });
    } catch (error) {
        console.error("Photo Upload DB Error:", error);
        res.status(500).json({ message: "Error saving photo to database" });
    }
};

// ============================================
// UPLOAD RESUME (Saves path to DB)
// ============================================
export const uploadStudentResume = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.id;
    const fileUrl = `/uploads/resumes/${req.file.filename}`;

    try {
        await db.query(
            'UPDATE student_profiles SET resume_url = $1 WHERE user_id = $2',
            [fileUrl, userId]
        );
        res.json({ message: 'Resume updated successfully', fileUrl });
    } catch (error) {
        console.error("Resume Upload DB Error:", error);
        res.status(500).json({ message: "Error saving resume to database" });
    }
};

export const addQualification = async (req, res) => {
    const { level, school_college_name, board_university, score_type, score, year_of_passing } = req.body;
    const userId = req.user.id;

    try {
        const query = `
            INSERT INTO student_qualifications 
            (student_id, level, school_college_name, board_university, score_type, score, year_of_passing)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const result = await db.query(query, [userId, level, school_college_name, board_university, score_type, score, year_of_passing]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Add Qual Error:", error);
        res.status(500).json({ message: "Error adding qualification" });
    }
};

export const deleteQualification = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        await db.query('DELETE FROM student_qualifications WHERE id = $1 AND student_id = $2', [id, userId]);
        res.json({ message: "Qualification deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting qualification" });
    }
};

// --- NEW: Experience Controllers ---
export const addExperience = async (req, res) => {
    const { job_title, company_name, duration, description } = req.body;
    const userId = req.user.id;

    try {
        const query = `
            INSERT INTO student_experience 
            (student_id, job_title, company_name, duration, description)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const result = await db.query(query, [userId, job_title, company_name, duration, description]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Add Exp Error:", error);
        // Fallback: If table doesn't exist, we can't save. 
        res.status(500).json({ message: "Error adding experience (Ensure DB table 'student_experience' exists)" });
    }
};

export const deleteExperience = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        await db.query('DELETE FROM student_experience WHERE id = $1 AND student_id = $2', [id, userId]);
        res.json({ message: "Experience deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting experience" });
    }
};

// ... existing imports and code ...

// =========================================================
// NEW: GET SINGLE JOB DETAILS (With Timeline & Status)
// =========================================================
// ... existing imports and functions ...

// =========================================================
// NEW: GET SINGLE JOB DETAILS (With Timeline & Status)
// =========================================================
export const getJobDetails = async (req, res) => {
    const { jobId } = req.params;
    const studentId = req.user.id;

    try {
        // 1. Fetch Job Info + Company Info
        const jobQuery = `
            SELECT jp.*, c.name AS company_name, c.website_url 
            FROM job_postings jp
            JOIN companies c ON jp.company_id = c.id
            WHERE jp.id = $1
        `;
        const jobRes = await db.query(jobQuery, [jobId]);

        if (jobRes.rows.length === 0) {
            return res.status(404).json({ message: "Job not found" });
        }

        // 2. Fetch Recruitment Timeline (Schedule)
        const timelineQuery = `
            SELECT * FROM recruitment_rounds 
            WHERE job_id = $1 
            ORDER BY round_number ASC
        `;
        const timelineRes = await db.query(timelineQuery, [jobId]);

        // 3. Fetch Student's Application (to check status like 'OFFER_RECEIVED')
        const appQuery = `
            SELECT * FROM job_applications 
            WHERE job_id = $1 AND student_id = $2
        `;
        const appRes = await db.query(appQuery, [jobId, studentId]);

        res.status(200).json({
            job: jobRes.rows[0],
            timeline: timelineRes.rows,
            application: appRes.rows[0] || null // null if they haven't applied
        });

    } catch (error) {
        console.error("Error fetching job details:", error);
        res.status(500).json({ message: "Server Error fetching job details" });
    }
};

// =========================================================
// NEW: RESPOND TO OFFER (Accept/Reject)
// =========================================================
export const respondToOffer = async (req, res) => {
    const { applicationId, decision } = req.body; 
    const studentId = req.user.id;

    // Validate Input
    if (!['ACCEPT', 'REJECT'].includes(decision)) {
        return res.status(400).json({ message: "Invalid decision. Must be ACCEPT or REJECT." });
    }

    try {
        const newStatus = decision === 'ACCEPT' ? 'OFFER_ACCEPTED' : 'OFFER_REJECTED';

        // Update Status safely
        const updateQuery = `
            UPDATE job_applications 
            SET status = $1, updated_at = NOW()
            WHERE id = $2 AND student_id = $3 AND status = 'OFFER_RECEIVED'
            RETURNING *
        `;

        const result = await db.query(updateQuery, [newStatus, applicationId, studentId]);

        if (result.rows.length === 0) {
            return res.status(400).json({ 
                message: "Update failed. Application not found or you do not have a pending offer." 
            });
        }

        res.status(200).json({ 
            message: `Offer ${decision === 'ACCEPT' ? 'Accepted' : 'Rejected'} successfully`,
            application: result.rows[0] 
        });

    } catch (error) {
        console.error("Error responding to offer:", error);
        res.status(500).json({ message: "Server Error processing offer response" });
    }
};