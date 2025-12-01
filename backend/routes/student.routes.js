import express from 'express';
import { getStudentDashboard } from '../controllers/student.controllers.js';

const router = express.Router();

// A student can get their dashboard
router.get('/dashboard', getStudentDashboard);

// You can add more student-only routes here
// router.get('/my-applications', getMyApplications);

export default router;