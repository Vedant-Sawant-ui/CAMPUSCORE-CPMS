import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Setup __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseUploadDir = path.join(__dirname, '..', 'uploads');

// Ensure Directories Exist
const photoDir = path.join(baseUploadDir, 'photos');
const resumeDir = path.join(baseUploadDir, 'resumes');
const resultsDir = path.join(baseUploadDir, 'results');

fs.mkdirSync(photoDir, { recursive: true });
fs.mkdirSync(resumeDir, { recursive: true });
fs.mkdirSync(resultsDir, { recursive: true });

// Photo Storage Configuration
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, photoDir),
  filename: (req, file, cb) => {
    if (!req.user || !req.user.id) return cb(new Error('User not authenticated'), null);
    const uniqueSuffix = req.user.id + '-' + Date.now();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const photoFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) { 
    cb(null, true); 
  } else { 
    cb(new Error('Only image files are allowed!'), false); 
  }
};

export const uploadPhoto = multer({
  storage: photoStorage,
  fileFilter: photoFileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // 5MB limit
});

// Resume Storage Configuration
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumeDir),
  filename: (req, file, cb) => {
    if (!req.user || !req.user.id) return cb(new Error('User not authenticated'), null);
    const uniqueSuffix = req.user.id + '-' + Date.now();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const resumeFileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|msword|vnd.openxmlformats-officedocument.wordprocessingml.document/;
  const mimetypeOk = allowedTypes.test(file.mimetype);
  const extnameOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  
  if (mimetypeOk && extnameOk) { 
    return cb(null, true); 
  }
  cb(new Error('Only PDF, DOC, or DOCX files are allowed!'));
};

export const uploadResume = multer({
  storage: resumeStorage,
  fileFilter: resumeFileFilter,
  limits: { fileSize: 1024 * 1024 * 10 } // 10MB limit
});

// Results Upload Configuration
const resultsStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resultsDir),
  filename: (req, file, cb) => {
    if (!req.user || !req.user.id) return cb(new Error('User not authenticated'), null);
    const uniqueSuffix = req.user.id + '-' + Date.now();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const resultsFileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|xlsx|xls|doc|docx|csv/;
  const mimetypeOk = allowedTypes.test(file.mimetype) || 
                     file.mimetype.includes('spreadsheet') || 
                     file.mimetype.includes('excel');
  const extnameOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  
  if (mimetypeOk || extnameOk) { 
    return cb(null, true); 
  }
  cb(new Error('Only PDF, Excel, or Word files are allowed for results!'));
};

export const uploadResults = multer({
  storage: resultsStorage,
  fileFilter: resultsFileFilter,
  limits: { fileSize: 1024 * 1024 * 20 } // 20MB limit for results
});
