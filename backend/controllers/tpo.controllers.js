import db from "../config/db.js";

// ============================================
// GET TPO DASHBOARD (Analytics)
// GET /api/tpo/dashboard
// ============================================
export const getTpoDashboard = async (req, res) => {
    try {
        // 1. Get Student Counts
        // --- FIX: Changed 'applications' to 'job_applications' ---
        const studentQuery = `
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role = 'Student') AS total,
                (SELECT COUNT(DISTINCT student_id) FROM job_applications WHERE status = 'Selected') AS placed
        `;
        const studentResult = await db.query(studentQuery);
        const totalStudents = parseInt(studentResult.rows[0].total) || 0;
        const placedStudents = parseInt(studentResult.rows[0].placed) || 0;

        // 2. Get Approval Counts
        const jobApprovalQuery = "SELECT COUNT(*) FROM job_postings WHERE status = 'pending_approval'";
        const resultApprovalQuery = "SELECT COUNT(*) FROM placement_results WHERE status = 'pending_approval'";
        
        const jobApprovalResult = await db.query(jobApprovalQuery);
        const resultApprovalResult = await db.query(resultApprovalQuery);

        // 3. Mock Year-on-Year Data
        const yearOnYearData = [
            { year: '2020', placed: 180 },
            { year: '2021', placed: 200 },
            { year: '2022', placed: 220 },
            { year: '2023', placed: 210 },
            { year: '2024', placed: 240 },
            { year: '2025', placed: placedStudents }, 
        ];

        // 4. Send combined response
        res.status(200).json({
            itDepartmentStats: {
                total: totalStudents,
                placed: placedStudents,
                unplaced: totalStudents - placedStudents,
            },
            approvalCounts: {
                jobs: parseInt(jobApprovalResult.rows[0].count) || 0,
                results: parseInt(resultApprovalResult.rows[0].count) || 0
            },
            itYearOnYearPlacement: yearOnYearData
        });

    } catch (error) {
        console.error("Error fetching TPO dashboard:", error);
        res.status(500).json({ message: "Server error fetching dashboard data." });
    }
};

// ============================================
// GET TPO STUDENT LIST
// GET /api/tpo/students
// ============================================
export const getTpoStudents = async (req, res) => {
    try {
        const query = `
            SELECT 
                u.id, 
                u.full_name AS name, 
                u.email, 
                sp.gr_no AS "grId", 
                sp.course, 
                sp.phone, 
                sp.cgpa, 
                sp.skills
            FROM users u
            JOIN student_profiles sp ON u.id = sp.user_id
            WHERE u.role = 'Student'
            ORDER BY sp.gr_no;
        `;
        const result = await db.query(query);
        
        // Mocking applications for the student view as that's complex
        const students = result.rows.map(student => ({
            ...student,
            applications: [
                { company: 'Mock Company', status: 'Interview Scheduled' }
            ]
        }));
        
        res.status(200).json({ students });
    } catch (error) {
        console.error("Error fetching TPO students:", error);
        res.status(500).json({ message: "Server error fetching students." });
    }
};

// ============================================
// GET TPO COMPANY LIST
// GET /api/tpo/companies
// ============================================
export const getTpoCompanies = async (req, res) => {
    try {
        // --- FIX: Changed 'applications' to 'job_applications' ---
        const query = `
            SELECT 
                c.id,
                c.name,
                c.description,
                c.name AS logo, 
                COALESCE(job_stats.jobsPosted, 0) AS "jobsPosted",
                COALESCE(hire_stats.hires, 0) AS "hires",
                '8.0 LPA' AS "highestPackage",
                '4.5 LPA' AS "averagePackage",
                '3.2 LPA' AS "lowestPackage",
                ARRAY['System Engineer', 'Cloud Practitioner'] AS "recentJobs"
            FROM companies c
            LEFT JOIN (
                SELECT company_id, COUNT(*) as jobsPosted
                FROM job_postings
                GROUP BY company_id
            ) job_stats ON c.id = job_stats.company_id
            LEFT JOIN (
                SELECT jp.company_id, COUNT(a.id) as hires
                FROM job_applications a 
                JOIN job_postings jp ON a.job_id = jp.id
                WHERE a.status = 'Selected'
                GROUP BY jp.company_id
            ) hire_stats ON c.id = hire_stats.company_id
            ORDER BY c.name;
        `;
        const result = await db.query(query);
        res.status(200).json({ companies: result.rows });
    } catch (error) {
        console.error("Error fetching TPO companies:", error);
        res.status(500).json({ message: "Server error fetching companies." });
    }
};

// ============================================
// GET PENDING JOB APPROVALS
// GET /api/tpo/approvals/jobs
// ============================================
export const getJobApprovals = async (req, res) => {
    try {
        const query = `
            SELECT 
                jp.id, 
                jp.title AS role, 
                c.name AS company, 
                jp.created_at AS date, 
                jp.status
            FROM job_postings jp
            JOIN companies c ON jp.company_id = c.id
            WHERE jp.status = 'pending_approval'
            ORDER BY jp.created_at DESC;
        `;
        const result = await db.query(query);
        res.status(200).json({ jobs: result.rows });
    } catch (error) {
        console.error("Error fetching job approvals:", error);
        res.status(500).json({ message: "Server error fetching job approvals." });
    }
};

// ============================================
// GET PENDING RESULT APPROVALS
// GET /api/tpo/approvals/results
// ============================================
export const getResultApprovals = async (req, res) => {
    try {
        const query = `
            SELECT 
                pr.id, 
                pr.status, 
                pr.submitted_at AS date, 
                pr.results_file_url, 
                jp.title AS drive, 
                c.name AS company
            FROM placement_results pr
            JOIN job_postings jp ON pr.job_id = jp.id
            JOIN companies c ON jp.company_id = c.id
            WHERE pr.status = 'pending_approval'
            ORDER BY pr.submitted_at DESC;
        `;
        const result = await db.query(query);

        // MOCKING the student list to match your frontend, as your DB only stores a file
        const pendingResults = result.rows.map(row => ({
            ...row,
            results: [
                { studentName: 'Priya Patel', studentId: 'GR20210002', status: 'Selected' },
                { studentName: 'Rohan Verma', studentId: 'GR20210005', status: 'Next Round (HR)' },
                { studentName: 'Alisha Singh', studentId: 'GR20210012', status: 'Not Selected' },
            ]
        }));
        
        res.status(200).json({ results: pendingResults });
    } catch (error) {
        console.error("Error fetching result approvals:", error);
        res.status(500).json({ message: "Server error fetching result approvals." });
    }
};

// ============================================
// APPROVE/REJECT A JOB
// PUT /api/tpo/approvals/jobs/:id
// ============================================
export const updateJobStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'
    const tpoId = req.user.id;

    // Convert frontend status 'approved' to DB status 'open'
    // Your SQL schema uses 'open', not 'approved'
    const newStatus = (status === 'approved') ? 'open' : 'rejected';

    try {
        const query = `
            UPDATE job_postings 
            SET 
                status = $1, 
                approved_by_tpo_id = $2, 
                approved_at = NOW()
            WHERE id = $3
            RETURNING *;
        `;
        const result = await db.query(query, [newStatus, tpoId, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Job posting not found." });
        }
        
        res.status(200).json({ 
            message: `Job ${status} successfully!`, 
            job: result.rows[0] 
        });
    } catch (error) {
        console.error("Error updating job status:", error);
        res.status(500).json({ message: "Server error updating job status." });
    }
};

// ============================================
// APPROVE/REJECT A RESULT
// PUT /api/tpo/approvals/results/:id
// ============================================
export const updateResultStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'
    const tpoId = req.user.id;

    // Status 'approved' or 'rejected' matches DB enum
    try {
        const query = `
            UPDATE placement_results 
            SET 
                status = $1, 
                reviewed_by_tpo_id = $2, 
                reviewed_at = NOW()
            WHERE id = $3
            RETURNING *;
        `;
        const result = await db.query(query, [status, tpoId, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Placement result not found." });
        }
        
        res.status(200).json({ 
            message: `Result ${status} successfully!`, 
            result: result.rows[0] 
        });
    } catch (error) {
        console.error("Error updating result status:", error);
        res.status(500).json({ message: "Server error updating result status." });
    }
};