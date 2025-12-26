// src/routes/taskerRoutes.js
// This file defines Tasker-related routes that require authentication.
// For Phase 1 we expose:
// - GET  /taskers/me        -> fetch the current logged-in tasker's profile
// - PATCH /taskers/me/media -> upload profile photo, ID photo, and selfie

const express = require("express");
const {
  getCurrentTasker,
  uploadTaskerMedia,
} = require("../controllers/taskerController");
const { authenticateTasker } = require("../middleware/authMiddleware");
const { uploadTaskerFiles } = require("../utils/upload");

// Create a router for all /taskers/* routes.
const router = express.Router();

// GET /taskers/me
// This route:
// - uses authenticateTasker to ensure the request has a valid Tasker JWT
// - then calls getCurrentTasker to return the profile and status
router.get("/me", authenticateTasker, getCurrentTasker);

// PATCH /taskers/me/media
// This route:
// - requires a valid Tasker JWT
// - uses Multer to process uploaded files
// - updates the Tasker record with file paths
router.patch(
  "/me/media",
  authenticateTasker,
  uploadTaskerFiles,
  uploadTaskerMedia
);

module.exports = router;