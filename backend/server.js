import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Database ---
import db from "./config/db.js";

// --- Routes ---
import authRoutes from './routes/auth.routes.js';
import studentRoutes from "./routes/student.routes.js";
import recruiterRoutes from "./routes/recruiter.routes.js";
import tpoRoutes from "./routes/tpo.routes.js";
import generalRoutes from './routes/general.routes.js';

// --- Middleware & Controllers ---
// Consolidated Import: No duplicates
import { protect, authorize, isRecruiterOrTPO } from './middleware/auth.middleware.js';
import { getAnnouncements, createAnnouncement } from './controllers/notification.controllers.js';

// --- Setup Directory for Static Files ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- Core Middleware ---
app.use(cors({
  origin: 'http://localhost:5173', // Your Frontend URL
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Serve Static Files (Photos, Resumes, Results) ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API Routes ---
app.use('/api/auth', authRoutes);

// Protected Role-Based Routes
app.use('/api/student', protect, authorize('student'), studentRoutes);
app.use('/api/recruiter', protect, authorize('recruiter'), recruiterRoutes);
app.use('/api/tpo', protect, authorize('tpo_admin'), tpoRoutes);

// General & Notification Routes
// Note: We use 'protect' here, not 'verifyToken'
app.get('/api/notifications', protect, getAnnouncements);
app.post('/api/notifications', protect, isRecruiterOrTPO, createAnnouncement);

// Public Routes (Jobs, etc.)
app.use('/api', generalRoutes);

// --- Health Check ---
app.get("/api/health", (req, res) =>
  db.query('SELECT NOW()')
    .then(result => res.status(200).send("Database OK: " + result.rows[0].now))
    .catch(err => res.status(500).json({ status: "error", message: err.message }))
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});