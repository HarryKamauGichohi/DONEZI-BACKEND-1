// src/routes/taskerRoutes.js
// Tasker-related routes that require authentication

import express from "express";
import {
  getCurrentTasker,
  uploadTaskerMedia,
} from "../controllers/taskerController.js";
import { authenticateTasker } from "../middleware/authMiddleware.js";
import { uploadTaskerFiles } from "../utils/upload.js";

// Create a router for all /taskers/* routes.
const router = express.Router();

// GET /taskers/me
router.get("/me", authenticateTasker, getCurrentTasker);

// PATCH /taskers/me/media
router.patch(
  "/me/media",
  authenticateTasker,
  uploadTaskerFiles,
  uploadTaskerMedia
);

// ✅ DEFAULT export (this is critical)
export default router;
