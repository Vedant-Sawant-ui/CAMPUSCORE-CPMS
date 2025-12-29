import express from 'express';
import {
    getStudentDashboard,
    getStudentApplications,
    applyToJob,
    updateStudentProfile,
    uploadStudentPhoto,
    uploadStudentResume,
    addQualification,
    deleteQualification,
    addExperience,
    deleteExperience,
    getJobDetails, 
    respondToOffer
} from '../controllers/student.controllers.js';

import { uploadPhoto, uploadResume } from '../middleware/upload.middleware.js';

const router = express.Router();

router.get('/dashboard', getStudentDashboard);
router.get('/applications', getStudentApplications);
router.post('/apply/:jobId', applyToJob);
router.put('/profile', updateStudentProfile);

router.post('/profile/photo', uploadPhoto.single('profilePhoto'), uploadStudentPhoto);
router.post('/profile/resume', uploadResume.single('resume'), uploadStudentResume);

// REAL ROUTES for Qualifications & Experience
router.post('/qualifications', addQualification);
router.delete('/qualifications/:id', deleteQualification);

router.post('/experience', addExperience);
router.delete('/experience/:id', deleteExperience);

router.get('/job/:jobId', getJobDetails);      // <--- For the Job Details Page
router.post('/offer/respond', respondToOffer);

export default router;