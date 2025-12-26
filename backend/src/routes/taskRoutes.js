// src/routes/taskRoutes.js

import express from "express";
import {
  handleCreateTask,
  handleListTasks,
  handleCreateBid,
  handleListBidsForTask,
  handleAssignTask,
} from "../controllers/taskController.js";
import { authenticateTasker } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /tasks
router.post("/", handleCreateTask);

// GET /tasks
router.get("/", handleListTasks);

// POST /tasks/:taskId/bids (protected)
router.post("/:taskId/bids", authenticateTasker, handleCreateBid);

// GET /tasks/:taskId/bids
router.get("/:taskId/bids", handleListBidsForTask);

// POST /tasks/:taskId/assign
router.post("/:taskId/assign", handleAssignTask);

export default router;
