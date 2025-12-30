// src/routes/taskRoutes.js

import express from "express";
import {
  handleCreateTask,
  handleCreateTaskAsClient,
  handleListTasks,
  handleCreateBid,
  handleListBidsForTask,
  handleAssignTask,
  handleUpdateTaskStatus,
} from "../controllers/taskController.js";
import { authenticateTasker, authenticateClient } from "../middleware/authMiddleware.js";
import { uploadTaskPhotos } from "../utils/upload.js";

const router = express.Router();

// POST /tasks (unauthenticated - for backward compatibility)
router.post("/", handleCreateTask);

// POST /tasks/client (authenticated - links task to client, supports photo uploads)
router.post("/client", authenticateClient, uploadTaskPhotos, handleCreateTaskAsClient);

// GET /tasks
router.get("/", handleListTasks);

// POST /tasks/:taskId/bids (protected)
router.post("/:taskId/bids", authenticateTasker, handleCreateBid);

// GET /tasks/:taskId/bids
router.get("/:taskId/bids", handleListBidsForTask);

// POST /tasks/:taskId/assign
router.post("/:taskId/assign", handleAssignTask);

// PATCH /tasks/:taskId/status - Update task status (IN_PROGRESS, COMPLETED)
router.patch("/:taskId/status", handleUpdateTaskStatus);

export default router;

