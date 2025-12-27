// src/routes/clientRoutes.js
// Client-related routes that require authentication

import express from "express";
import {
  getCurrentClient,
  getMyTasks,
} from "../controllers/clientController.js";
import { authenticateClient } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /clients/me - Get current client profile
router.get("/me", authenticateClient, getCurrentClient);

// GET /clients/me/tasks - Get all tasks posted by the current client
router.get("/me/tasks", authenticateClient, getMyTasks);

export default router;
