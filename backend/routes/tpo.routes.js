import express from 'express';
import {
    getTpoDashboard,
    getTpoStudents,
    getTpoCompanies,
    getJobApprovals,
    getResultApprovals,
    updateJobStatus,
    updateResultStatus
} from '../controllers/tpo.controllers.js';
// Note: The 'protect' and 'authorize' middleware are applied in server.js,
// so we don't need to add them here again.

const router = express.Router();

// --- Dashboard & Analytics ---
// GET /api/tpo/dashboard
router.get('/dashboard', getTpoDashboard);

// --- Data Views ---
// GET /api/tpo/students
router.get('/students', getTpoStudents);
// GET /api/tpo/companies
router.get('/companies', getTpoCompanies);

// --- Approval Queues ---
// GET /api/tpo/approvals/jobs (Get pending job postings)
router.get('/approvals/jobs', getJobApprovals);
// GET /api/tpo/approvals/results (Get pending placement results)
router.get('/approvals/results', getResultApprovals);

// --- Approval Actions ---
// PUT /api/tpo/approvals/jobs/:id (Approve or reject a job posting)
router.put('/approvals/jobs/:id', updateJobStatus);
// PUT /api/tpo/approvals/results/:id (Approve or reject placement results)
router.put('/approvals/results/:id', updateResultStatus);

export default router;