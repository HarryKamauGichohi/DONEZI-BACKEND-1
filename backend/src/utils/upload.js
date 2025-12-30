// src/utils/upload.js
// Multer configuration for file uploads (ESM version)

import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Needed because __dirname does not exist in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the base uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadsDir);
  },

  filename(req, file, cb) {
    const ext = path.extname(file.originalname) || "";
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.fieldname}${ext}`);
  },
});

// Optional file filter - allow images only for task photos
function imageFilter(req, file, cb) {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
}

// General file filter (allow all)
function fileFilter(req, file, cb) {
  cb(null, true);
}

// Multer instance for tasker files
const uploadTasker = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Multer instance for task photos or portfolio items
const uploadPortfolio = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'application/pdf'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only images, videos (mp4/webm), and PDFs are allowed'), false);
    }
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit for portfolio items (especially videos)
  },
});

// Multer instance for task photos
const uploadTask = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for task photos
  },
});

// ✅ NAMED EXPORTS
export const uploadTaskerFiles = uploadTasker.fields([
  { name: "profilePhoto", maxCount: 1 },
  { name: "idPhoto", maxCount: 1 },
  { name: "idPhotoBack", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]);

// Task photos upload - up to 5 photos
export const uploadTaskPhotos = uploadTask.array("photos", 5);

// Portfolio upload - up to 10 items (photos, videos, docs)
export const uploadTaskerPortfolio = uploadPortfolio.array("portfolio", 10);


