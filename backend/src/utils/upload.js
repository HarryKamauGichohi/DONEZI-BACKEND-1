// src/utils/upload.js
// This file configures Multer, the library we use for handling file uploads.
// In Phase 1, Taskers can upload:
// - profile photo
// - ID photo
// - selfie
//
// We store files on disk inside the "uploads" folder and save ONLY the file path
// in the database (never the actual image data).

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure the base uploads directory exists.
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  // recursive: true means it will create parent folders if they don't exist
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure where and how files are stored.
const storage = multer.diskStorage({
  // Decide which folder to put incoming files in.
  destination: (req, file, cb) => {
    // For now we keep it simple and store everything in /uploads.
    cb(null, uploadsDir);
  },

  // Decide the actual filename used on disk.
  filename: (req, file, cb) => {
    // Extract the original extension (.jpg, .png, etc.).
    const ext = path.extname(file.originalname) || "";

    // Build a simple, mostly-unique filename:
    //   <timestamp>-<random>-<fieldName><extension>
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeName = `${unique}-${file.fieldname}${ext}`;

    cb(null, safeName);
  },
});

// Basic file filter – in a real app you might restrict to image MIME types.
function fileFilter(req, file, cb) {
  // Example: accept all file types for now.
  cb(null, true);
}

// Create the Multer instance.
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file, to avoid huge uploads
  },
});

// This helper expects three fields in the multipart/form-data request:
// - profilePhoto (single file)
// - idPhoto      (single file)
// - selfie       (single file)
//
// Example usage on the frontend with form-data:
// - key: profilePhoto, type: File
// - key: idPhoto,      type: File
// - key: selfie,       type: File
const uploadTaskerFiles = upload.fields([
  { name: "profilePhoto", maxCount: 1 },
  { name: "idPhoto", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]);

module.exports = {
  uploadTaskerFiles,
};


