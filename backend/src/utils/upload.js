// src/utils/upload.js
// Multer configuration for tasker media uploads (ESM version)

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

// Optional file filter
function fileFilter(req, file, cb) {
  cb(null, true);
}

// Multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// ✅ NAMED EXPORT (this is the key)
export const uploadTaskerFiles = upload.fields([
  { name: "profilePhoto", maxCount: 1 },
  { name: "idPhoto", maxCount: 1 },
  { name: "idPhotoBack", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]);
