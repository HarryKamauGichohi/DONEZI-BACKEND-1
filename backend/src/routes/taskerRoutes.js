// src/routes/taskerRoutes.js
// Tasker-related routes that require authentication

import express from "express";
import {
  getCurrentTasker,
  uploadTaskerMedia,
  updateCurrentTaskerProfile,
  getMyBids,
  getMyCurrentTasks,
  getMyPendingTasks,
  getMyCompletedTasks,
  handleStartTask,
} from "../controllers/taskerController.js";
import { handleGetTaskerReviews } from "../controllers/reviewController.js";
import { authenticateTasker } from "../middleware/authMiddleware.js";
import { uploadTaskerFiles } from "../utils/upload.js";

// Create a router for all /taskers/* routes.
const router = express.Router();

// GET /taskers/me
router.get("/me", authenticateTasker, getCurrentTasker);

// PATCH /taskers/me - Update profile (valueSummary, isAvailable, etc.)
router.patch("/me", authenticateTasker, updateCurrentTaskerProfile);

// PATCH /taskers/me/media
router.patch(
  "/me/media",
  authenticateTasker,
  uploadTaskerFiles,
  uploadTaskerMedia
);

// GET /taskers/me/bids - Get all bids placed by the current tasker
router.get("/me/bids", authenticateTasker, getMyBids);

// GET /taskers/me/current-tasks - Get tasks assigned to tasker (IN_PROGRESS)
router.get("/me/current-tasks", authenticateTasker, getMyCurrentTasks);

// GET /taskers/me/pending-tasks - Get tasks assigned but not started (ASSIGNED)
router.get("/me/pending-tasks", authenticateTasker, getMyPendingTasks);

// GET /taskers/me/completed-tasks - Get completed tasks
router.get("/me/completed-tasks", authenticateTasker, getMyCompletedTasks);

// POST /taskers/me/tasks/:taskId/start - Start a task
router.post("/me/tasks/:taskId/start", authenticateTasker, handleStartTask);

// GET /taskers/:taskerId/reviews - Get all reviews for a tasker (public)
router.get("/:taskerId/reviews", handleGetTaskerReviews);

// ✅ DEFAULT export (this is critical)
export default router;
