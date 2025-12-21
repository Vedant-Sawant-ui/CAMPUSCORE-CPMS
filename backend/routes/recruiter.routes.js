import express from 'express';
import {
    getRecruiterDashboard,
    createJobPosting,
    getJobApplicants,
    concludeJobDrive,
    updateApplicantStatus, // Controller function for updating status
    uploadResult
} from '../controllers/recruiter.controllers.js'; // Ensure the controller file name is correct
import { uploadResults } from '../middleware/upload.middleware.js'; // Multer middleware for file uploads
import { protect, authorize } from '../middleware/auth.middleware.js'; // Assuming you have auth middleware

const router = express.Router();

// Apply protect middleware to all recruiter routes
// Apply authorize middleware to ensure only 'Recruiter' role can access
router.use(protect);
router.use(authorize('recruiter')); // Only users with the 'Recruiter' role

// --- Define Routes ---

// GET /api/recruiter/dashboard
// Fetches initial data for the dashboard view
router.get('/dashboard', getRecruiterDashboard);

// POST /api/recruiter/jobs
// Creates a new job posting (status will be pending_approval)
router.post('/jobs', createJobPosting);

// PUT /api/recruiter/jobs/:jobId/conclude
// Marks a job posting as 'closed'
router.put('/jobs/:jobId/conclude', concludeJobDrive);

// GET /api/recruiter/jobs/:jobId/applicants
// Gets all applicants for a specific job posting
router.get('/jobs/:jobId/applicants', getJobApplicants);

// PUT /api/recruiter/applicants/:appId/status
// Updates the status of a specific application (e.g., 'Shortlisted', 'Rejected')
router.put('/applicants/:appId/status', updateApplicantStatus);

// POST /api/recruiter/results/upload
// Uploads the final results file for a concluded job drive
// Uses multer middleware 'uploadResults' to handle the file ('resultsFile' is the field name)
router.post('/results/upload', uploadResults.single('resultsFile'), uploadResult);

export default router;

