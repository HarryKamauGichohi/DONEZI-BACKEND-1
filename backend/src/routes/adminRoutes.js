// src/routes/adminRoutes.js
// Admin-only routes:
// - GET  /admin/taskers              (list all taskers)
// - GET  /admin/taskers/pending      (list only taskers under review)
// - GET  /admin/taskers/:id          (view single tasker details)
// - PATCH /admin/taskers/:id/status  (legacy status update)
// - POST /admin/taskers/:id/approve  (approve tasker)
// - POST /admin/taskers/:id/reject   (reject tasker)

const express = require("express");
const {
  getAllTaskers,
  getPendingTaskers,
  getTaskerDetails,
  changeTaskerStatus,
  approveTaskerHandler,
  rejectTaskerHandler,
} = require("../controllers/adminController");
const { authenticateAdmin } = require("../middleware/authMiddleware");

// Create a router for all /admin/* routes.
const router = express.Router();

// GET /admin/taskers
// Protected: Admin must be logged in.
router.get("/taskers", authenticateAdmin, getAllTaskers);

// GET /admin/taskers/pending
// Protected: Admin must be logged in.
router.get("/taskers/pending", authenticateAdmin, getPendingTaskers);

// GET /admin/taskers/:id
// Protected: Admin must be logged in.
router.get("/taskers/:id", authenticateAdmin, getTaskerDetails);

// PATCH /admin/taskers/:id/status
// Protected: Admin must be logged in.
router.patch("/taskers/:id/status", authenticateAdmin, changeTaskerStatus);

// POST /admin/taskers/:id/approve
// Protected: Admin must be logged in.
router.post("/taskers/:id/approve", authenticateAdmin, approveTaskerHandler);

// POST /admin/taskers/:id/reject
// Protected: Admin must be logged in.
router.post("/taskers/:id/reject", authenticateAdmin, rejectTaskerHandler);

module.exports = router;

