import db from '../config/db.js';

// ============================================
// Get Active Job Postings
// ============================================
export const getActiveJobs = async (req, res) => {
    try {
        console.log("Fetching active jobs...");
        const query = `
            SELECT 
                jp.*, 
                c.name AS company_name
            FROM job_postings jp
            JOIN companies c ON jp.company_id = c.id
            WHERE jp.status = 'open'
            ORDER BY jp.deadline ASC NULLS LAST, jp.created_at DESC;
        `;
        
        const result = await db.query(query);

        console.log("Jobs found in DB:", result.rows.length);
        
        // Restructure to nest company info
        const jobs = result.rows.map(row => {
            const { company_name, company_id, ...jobData } = row;
            return {
                ...jobData,
                companies: {
                    id: company_id,
                    name: company_name
                }
            };
        });
        
        res.status(200).json({ jobs });
    } catch (error) {
        console.error("Error fetching active jobs:", error);
        res.status(500).json({ message: "Server error fetching jobs." });
    }
};

// ============================================
// Get Announcements
// ============================================
export const getAnnouncements = async (req, res) => {
    try {
        const query = `
            SELECT * 
            FROM announcements 
            ORDER BY created_at DESC;
        `;
        
        const result = await db.query(query);
        res.status(200).json({ announcements: result.rows });
    } catch (error) {
        console.error("Error fetching announcements:", error);
        res.status(500).json({ message: "Server error fetching announcements." });
    }
};

// ============================================
// Get Student Applications (FIXED - was missing)
// ============================================
export const getStudentApplications = async (req, res) => {
    try {
        const studentId = req.user.id; // From auth middleware
        
        // FIXED: Table name is 'applications' not 'job_applications' (per your ERD)
        const query = `
            SELECT 
                a.*,
                jp.title,
                jp.description,
                jp.package,
                jp.deadline,
                c.name AS company_name
            FROM job_applications a
            JOIN job_postings jp ON a.job_id = jp.id
            JOIN companies c ON jp.company_id = c.id
            WHERE a.student_id = $1
            ORDER BY a.applied_on DESC;
        `;
        
        const result = await db.query(query, [studentId]);
        
        // Restructure to nest job_postings and companies
        const applications = result.rows.map(row => {
            const { title, description, package: pkg, deadline, company_name, ...appData } = row;
            return {
                ...appData,
                job_postings: {
                    title,
                    description,
                    package: pkg,
                    deadline,
                    companies: {
                        name: company_name
                    }
                }
            };
        });
        
        res.status(200).json({ applications });
    } catch (error) {
        console.error("Error fetching student applications:", error);
        res.status(500).json({ message: "Server error fetching applications." });
    }
};

// ============================================
// Apply to Job
// ============================================
export const applyToJob = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { jobId } = req.params;
        
        // 1. FIX: Change 'applications' to 'job_applications'
        const checkQuery = `
            SELECT id 
            FROM job_applications 
            WHERE student_id = $1 AND job_id = $2;
        `;
        const checkResult = await db.query(checkQuery, [studentId, jobId]);
        
        if (checkResult.rows.length > 0) {
            return res.status(400).json({ message: "You have already applied to this job." });
        }
        
        // 2. FIX: Change 'applications' to 'job_applications'
        const insertQuery = `
            INSERT INTO job_applications (student_id, job_id, status, applied_on)
            VALUES ($1, $2, 'Applied', NOW())
            RETURNING *;
        `;
        const result = await db.query(insertQuery, [studentId, jobId]);
        
        res.status(201).json({ 
            message: "Application submitted successfully!", 
            application: result.rows[0] 
        });
    } catch (error) {
        console.error("Error applying to job:", error);
        res.status(500).json({ message: "Server error applying to job." });
    }
};