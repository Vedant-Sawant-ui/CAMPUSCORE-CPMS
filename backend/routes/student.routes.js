import express from 'express';
import {
    getStudentDashboard,
    getStudentApplications,
    applyToJob,
    updateStudentProfile,
    uploadStudentPhoto,
    uploadStudentResume
} from '../controllers/student.controllers.js';

// We need these for uploading profile photos and resumes
import { uploadPhoto, uploadResume } from '../middleware/upload.middleware.js';

const router = express.Router();

// Dashboard & Data
router.get('/dashboard', getStudentDashboard);
router.get('/applications', getStudentApplications);

// Actions
router.post('/apply/:jobId', applyToJob);

// Profile Management
router.put('/profile', updateStudentProfile);

// Photo Upload: Middleware (Multer) -> Controller (DB Update)
router.post('/profile/photo', uploadPhoto.single('profilePhoto'), uploadStudentPhoto);

// Resume Upload: Middleware (Multer) -> Controller (DB Update)
router.post('/profile/resume', uploadResume.single('resume'), uploadStudentResume);


// Placeholder routes for Qualifications/Experience (to prevent 404s)
router.post('/qualifications', (req, res) => res.json({ message: "Saved" }));
router.delete('/qualifications/:id', (req, res) => res.json({ message: "Deleted" }));
router.post('/experience', (req, res) => res.json({ message: "Saved" }));
router.delete('/experience/:id', (req, res) => res.json({ message: "Deleted" }));

export default router;