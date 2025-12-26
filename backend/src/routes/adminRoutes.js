// src/routes/adminRoutes.js
// Admin-only routes:
// - GET  /admin/taskers              (list all taskers)
// - GET  /admin/taskers/pending      (list only taskers under review)
// - GET  /admin/taskers/:id          (view single tasker details)
// - PATCH /admin/taskers/:id/status  (legacy status update)
// - POST /admin/taskers/:id/approve  (approve tasker)
// - POST /admin/taskers/:id/reject   (reject tasker)

import { Router } from "express";

import {
  getAllTaskers,
  getPendingTaskers,
  getTaskerDetails,
  changeTaskerStatus,
  approveTaskerHandler,
  rejectTaskerHandler,
} from "../controllers/adminController.js";

import { authenticateAdmin } from "../middleware/authMiddleware.js";

// Create a router for all /admin/* routes.
const router = Router();

// GET /admin/taskers
router.get("/taskers", authenticateAdmin, getAllTaskers);

// GET /admin/taskers/pending
router.get("/taskers/pending", authenticateAdmin, getPendingTaskers);

// GET /admin/taskers/:id
router.get("/taskers/:id", authenticateAdmin, getTaskerDetails);

// PATCH /admin/taskers/:id/status
router.patch("/taskers/:id/status", authenticateAdmin, changeTaskerStatus);

// POST /admin/taskers/:id/approve
router.post("/taskers/:id/approve", authenticateAdmin, approveTaskerHandler);

// POST /admin/taskers/:id/reject
router.post("/taskers/:id/reject", authenticateAdmin, rejectTaskerHandler);

// Export router (ES module)
export default router;
