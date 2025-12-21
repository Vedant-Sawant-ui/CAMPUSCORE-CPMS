import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// --- (NEW) Imports for static files and missing routes ---
import path from 'path';
import { fileURLToPath } from 'url';
import generalRoutes from './routes/general.routes.js'; // <-- 1. IMPORTED This

// --- 1. Database & Route Imports ---
import db from "./config/db.js";
import authRoutes from './routes/auth.routes.js';
import studentRoutes from "./routes/student.routes.js";
import recruiterRoutes from "./routes/recruiter.routes.js";
import tpoRoutes from "./routes/tpo.routes.js";

// --- 2. Middleware Imports ---
import { protect, authorize } from './middleware/auth.middleware.js';

// --- (NEW) Setup __dirname for ES Modules ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- 3. Core Middleware ---

// --- CHANGED: Configured CORS for Credentials ---
// app.use(cors()); // <-- Your old code
app.use(cors({
  origin: 'http://localhost:5173', // <-- URL of your React frontend
  credentials: true                // <-- Allows frontend to send/receive cookies
}));
// ------------------------------------------------

app.use(cookieParser());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// --- (NEW) Serve Static Files ---
// This makes profile pictures and resumes (in your 'uploads' folder)
// accessible via URLs like http://localhost:5000/uploads/photos/filename.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// ------------------------------------------------

// --- 4. API Routes---
app.use('/api/auth', authRoutes);
app.use('/api/student', protect, authorize('student'), studentRoutes);
app.use('/api/recruiter', protect, authorize('recruiter'), recruiterRoutes);
app.use('/api/tpo', protect, authorize('tpo_admin'), tpoRoutes);

// --- (NEW) Added Missing General Routes ---
// This fixes the 404 error for /api/jobs and /api/announcements
app.use('/api', generalRoutes);
// ------------------------------------------------

// --- 5. Health & Test Routes ---
app.get("/api/health", (req, res) => 
  db.query('SELECT NOW()')
    .then(result => res.status(200).send("Database OK: " + result.rows[0].now))
    .catch(err => res.status(500).json({ status: "error", message: err.message }))
);

app.get("/", (req, res) => {
    res.send("Campus Core Backend is running");
});

// --- 6. Server Start ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});