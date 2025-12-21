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
        full_name, // From users table
        middle_name, last_name, father_name, mother_name, // From profile table
        dob, gender, nationality, differently_abled, category, // From profile table
        phone, about_yourself, course, cgpa, skills, // From profile table
        links // From links table
    } = req.body;
    
    const userId = req.user.id;

    try {
        await db.query('BEGIN'); // Start Transaction

        // 1. Update Full Name in Users table
        if (full_name) {
            await db.query('UPDATE users SET full_name = $1 WHERE id = $2', [full_name, userId]);
        }

        // 2. Update Student Profile Details
        // We use COALESCE to keep existing values if new ones are null (optional, but safer)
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

        // 3. Update or Insert Links
        if (links) {
            const { portfolio_url, linkedin_url, github_url, other_url } = links;
            const linkCheck = await db.query('SELECT id FROM student_links WHERE student_id = $1', [userId]);

            if (linkCheck.rows.length > 0) {
                // Update existing
                await db.query(`
                    UPDATE student_links SET
                        portfolio_url = $1, linkedin_url = $2, github_url = $3, other_url = $4, updated_at = NOW()
                    WHERE student_id = $5`,
                    [portfolio_url, linkedin_url, github_url, other_url, userId]
                );
            } else {
                // Insert new
                await db.query(`
                    INSERT INTO student_links (student_id, portfolio_url, linkedin_url, github_url, other_url)
                    VALUES ($1, $2, $3, $4, $5)`,
                    [userId, portfolio_url, linkedin_url, github_url, other_url]
                );
            }
        }

        await db.query('COMMIT'); // Commit Transaction
        res.json({ message: "Profile updated successfully" });

    } catch (error) {
        await db.query('ROLLBACK'); // Fail safely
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