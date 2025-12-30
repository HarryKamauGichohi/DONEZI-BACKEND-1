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
  // new handlers
  listAllClientsHandler,
  getClientHistoryHandler,
  updateClientSuspensionHandler,
  getAllTasksHandler,
  getTaskDetailsHandler,
  updateTaskControlHandler,
  promoteTaskerHandler,
} from "../controllers/adminController.js";

import {
  handleGetAllAdmins,
  handleSuspendAdmin,
  handleBlockAdmin,
  handleUnblockAdmin,
  handleUpdateOwnCredentials,
} from "../controllers/masterAdminController.js";

import {
  handleListPendingRequests,
  handleApproveRequest,
  handleRejectRequest,
} from "../controllers/profileChangeController.js";

import { authenticateAdmin, requireMasterAdmin } from "../middleware/authMiddleware.js";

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

// GET /admin/clients - list all clients and their tasks
router.get("/clients", authenticateAdmin, listAllClientsHandler);

// GET /admin/clients/:id/history - get detailed client history
router.get("/clients/:id/history", authenticateAdmin, getClientHistoryHandler);

// PATCH /admin/clients/:id/suspension - suspend/reactivate client
router.patch("/clients/:id/suspension", authenticateAdmin, updateClientSuspensionHandler);

// GET /admin/tasks - list all tasks
router.get("/tasks", authenticateAdmin, getAllTasksHandler);

// GET /admin/tasks/:id - get task details
router.get("/tasks/:id", authenticateAdmin, getTaskDetailsHandler);

// PATCH /admin/tasks/:id/control - task management (suspend, block bids)
router.patch("/tasks/:id/control", authenticateAdmin, updateTaskControlHandler);

// POST /admin/taskers/:id/promote - create an Admin from a tasker
router.post("/taskers/:id/promote", authenticateAdmin, promoteTaskerHandler);

// --- MASTER ADMIN ONLY ROUTES ---

// GET /admin/admins - list all admins
router.get("/admins", authenticateAdmin, requireMasterAdmin, handleGetAllAdmins);

// PATCH /admin/admins/:id/suspend - suspend an admin
router.patch("/admins/:id/suspend", authenticateAdmin, requireMasterAdmin, handleSuspendAdmin);

// PATCH /admin/admins/:id/block - permanently block an admin
router.patch("/admins/:id/block", authenticateAdmin, requireMasterAdmin, handleBlockAdmin);

// PATCH /admin/admins/:id/unblock - reactivate an admin account
router.patch("/admins/:id/unblock", authenticateAdmin, requireMasterAdmin, handleUnblockAdmin);

// PATCH /admin/me/credentials - update master admin's own credentials
router.patch("/me/credentials", authenticateAdmin, handleUpdateOwnCredentials);

// --- PROFILE CHANGE REQUESTS ---

// GET /admin/change-requests - list all pending requests
router.get("/change-requests", authenticateAdmin, handleListPendingRequests);

// POST /admin/change-requests/:id/approve - approve a request
router.post("/change-requests/:id/approve", authenticateAdmin, handleApproveRequest);

// POST /admin/change-requests/:id/reject - reject a request
router.post("/admin/change-requests/:id/reject", authenticateAdmin, handleRejectRequest);

// Export router (ES module)
export default router;
