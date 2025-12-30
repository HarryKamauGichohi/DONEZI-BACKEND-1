// src/routes/clientRoutes.js
// Client-related routes that require authentication

import express from "express";
import {
  getCurrentClient,
  getMyTasks,
  handleDeleteClientAccount,
} from "../controllers/clientController.js";
import { handleClientChangeRequest, handleListUserRequests } from "../controllers/profileChangeController.js";
import { authenticateClient } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /clients/me - Get current client profile
router.get("/me", authenticateClient, getCurrentClient);

// GET /clients/me/tasks - Get all tasks posted by the current client
router.get("/me/tasks", authenticateClient, getMyTasks);

// POST /clients/me/change-request - Request sensitive info change
router.post("/me/change-request", authenticateClient, handleClientChangeRequest);
router.get("/me/change-requests", authenticateClient, handleListUserRequests);

// DELETE /clients/me - Delete client account
router.delete("/me", authenticateClient, handleDeleteClientAccount);

export default router;
