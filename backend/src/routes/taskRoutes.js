// src/routes/taskRoutes.js
// This file defines the core marketplace routes related to Tasks and Bids.
// Base URL prefix (set in app.js): /tasks
//
// Endpoints:
// - POST   /tasks              -> client posts a new task (no auth)
// - GET    /tasks              -> task feed, with optional filters
// - POST   /tasks/:taskId/bids -> tasker places a bid (auth required)
// - GET    /tasks/:taskId/bids -> list bids for a task (public)
// - POST   /tasks/:taskId/assign -> client selects a bid (no auth yet)

const express = require("express");
const {
  handleCreateTask,
  handleListTasks,
  handleCreateBid,
  handleListBidsForTask,
  handleAssignTask,
} = require("../controllers/taskController");
const { authenticateTasker } = require("../middleware/authMiddleware");

// Create a router for all /tasks/* routes.
const router = express.Router();

// POST /tasks
// Public: client posts a new task.
router.post("/", handleCreateTask);

// GET /tasks
// Public: task feed, supports filters via query params.
router.get("/", handleListTasks);

// POST /tasks/:taskId/bids
// Protected: only authenticated taskers can place bids.
router.post("/:taskId/bids", authenticateTasker, handleCreateBid);

// GET /tasks/:taskId/bids
// Public: view all bids for a given task.
router.get("/:taskId/bids", handleListBidsForTask);

// POST /tasks/:taskId/assign
// Public (Phase 2): client selects a bid to assign the task.
router.post("/:taskId/assign", handleAssignTask);

module.exports = router;


