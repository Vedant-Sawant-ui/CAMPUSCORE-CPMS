import db from "../config/db.js";

// ============================================
// GET TPO DASHBOARD (Analytics)
// GET /api/tpo/dashboard
// ============================================
export const getTpoDashboard = async (req, res) => {
    try {
        // 1. Student Counts (Total vs Placed)
        // Uses lowercase 'student' and 'Selected' status
        const studentQuery = `
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role = 'student') AS total,
                (SELECT COUNT(DISTINCT student_id) FROM job_applications WHERE status = 'Selected') AS placed
        `;
        const studentResult = await db.query(studentQuery);
        const totalStudents = parseInt(studentResult.rows[0].total) || 0;
        const placedStudents = parseInt(studentResult.rows[0].placed) || 0;

        // 2. Approval Counts
        const jobApprovalQuery = "SELECT COUNT(*) FROM job_postings WHERE status = 'pending_approval'";
        const resultApprovalQuery = "SELECT COUNT(*) FROM placement_results WHERE status = 'pending_approval'";
        
        const jobApprovalResult = await db.query(jobApprovalQuery);
        const resultApprovalResult = await db.query(resultApprovalQuery);

        // 3. Real Year-on-Year Data (Based on Batch/Year of Passing)
        // Groups placed students by their passing year from student_qualifications
        const yearQuery = `
            SELECT 
                sq.year_of_passing::text as year, 
                COUNT(DISTINCT ja.student_id)::int as placed
            FROM job_applications ja
            JOIN student_qualifications sq ON ja.student_id = sq.student_id
            WHERE ja.status = 'Selected' AND sq.level = 'Engg' -- Assuming 'Engg' is the highest qual
            GROUP BY sq.year_of_passing
            ORDER BY sq.year_of_passing ASC
            LIMIT 5;
        `;
        const yearResult = await db.query(yearQuery);
        
        // If no data exists, provide a safe default for the chart to render
        const yearOnYearData = yearResult.rows.length > 0 
            ? yearResult.rows 
            : [{ year: new Date().getFullYear().toString(), placed: 0 }];

        // 4. Send combined response
        res.status(200).json({
            itDepartmentStats: {
                total: totalStudents,
                placed: placedStudents,
                unplaced: Math.max(0, totalStudents - placedStudents),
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
// GET TPO STUDENT LIST (With Real Applications)
// GET /api/tpo/students
// ============================================
export const getTpoStudents = async (req, res) => {
    try {
        // Fetches student details AND aggregates their applications into a JSON array
        const query = `
            SELECT 
                u.id, 
                u.full_name AS name, 
                u.email, 
                sp.gr_no AS "grId", 
                sp.course, 
                sp.phone, 
                sp.cgpa, 
                sp.skills,
                COALESCE(
                    (
                        SELECT json_agg(json_build_object('company', c.name, 'status', ja.status))
                        FROM job_applications ja
                        JOIN job_postings jp ON ja.job_id = jp.id
                        JOIN companies c ON jp.company_id = c.id
                        WHERE ja.student_id = u.id
                    ), 
                    '[]'
                ) AS applications
            FROM users u
            JOIN student_profiles sp ON u.id = sp.user_id
            WHERE u.role = 'student'
            ORDER BY sp.gr_no;
        `;
        const result = await db.query(query);
        
        res.status(200).json({ students: result.rows });
    } catch (error) {
        console.error("Error fetching TPO students:", error);
        res.status(500).json({ message: "Server error fetching students." });
    }
};

// ============================================
// GET TPO COMPANY LIST (Real Stats)
// GET /api/tpo/companies
// ============================================
export const getTpoCompanies = async (req, res) => {
    try {
        // Calculates stats from job_postings and job_applications
        // NOTE: Extracting numbers from 'package' string (e.g. '12 LPA') using regex
        const query = `
            SELECT 
                c.id,
                c.name,
                c.description,
                substring(c.name, 1, 2) AS logo, 
                COUNT(DISTINCT jp.id)::int AS "jobsPosted",
                COUNT(DISTINCT CASE WHEN ja.status = 'Selected' THEN ja.id END)::int AS "hires",
                
                -- Package calculations (Extract numbers from strings like "12 LPA")
                COALESCE(MAX((substring(jp.package FROM '[0-9]+\.?[0-9]*')::numeric)), 0) || ' LPA' AS "highestPackage",
                COALESCE(ROUND(AVG((substring(jp.package FROM '[0-9]+\.?[0-9]*')::numeric)), 1), 0) || ' LPA' AS "averagePackage",
                COALESCE(MIN((substring(jp.package FROM '[0-9]+\.?[0-9]*')::numeric)), 0) || ' LPA' AS "lowestPackage",
                
                -- Aggregating recent job titles
                COALESCE(
                    ARRAY_AGG(DISTINCT jp.title) FILTER (WHERE jp.created_at > NOW() - INTERVAL '3 months'), 
                    ARRAY[]::text[]
                ) AS "recentJobs"
            FROM companies c
            LEFT JOIN job_postings jp ON c.id = jp.company_id
            LEFT JOIN job_applications ja ON jp.id = ja.job_id
            GROUP BY c.id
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

        // Note: We cannot show the list of students here because the Recruiter 
        // only uploaded a File (Excel/PDF). The database does not know which 
        // specific students are inside that file until the TPO downloads and reads it.
        // We return an empty results array to prevent frontend errors.
        const pendingResults = result.rows.map(row => ({
            ...row,
            results: [] // Empty because data is in the file_url, not in DB rows yet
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

    // Map 'approved' to DB status 'open'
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