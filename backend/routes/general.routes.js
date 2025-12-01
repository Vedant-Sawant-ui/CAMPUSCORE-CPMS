import express from 'express';
import { getActiveJobs, getAnnouncements } from '../controllers/general.controllers.js';
// 'protect' is applied in server.js, so these are already protected

const router = express.Router();

router.get('/jobs', getActiveJobs);
router.get('/announcements', getAnnouncements);

export default router;