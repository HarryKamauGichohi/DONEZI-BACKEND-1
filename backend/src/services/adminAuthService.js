// src/services/adminAuthService.js
// Business logic for Admin authentication and admin-only actions.

const bcrypt = require("bcryptjs"); // used to compare admin passwords safely
const prisma = require("../utils/prisma"); // shared Prisma client
const { generateToken } = require("../utils/jwt"); // helper to create JWT tokens

/**
 * Log in an admin by email + password.
 * - Looks up the admin in the database.
 * - Compares the provided password to the stored hash.
 * - Returns a JWT token and admin profile info.
 */
async function loginAdmin({ email, password }) {
  const admin = await prisma.admin.findUnique({
    where: { email },
  });

  if (!admin) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const token = generateToken({ adminId: admin.id, role: "ADMIN" });

  return { admin, token };
}

/**
 * Fetch all taskers (for admin dashboard).
 * Includes status and approval info so the admin can see who needs review.
 */
async function listAllTaskers() {
  return prisma.tasker.findMany({
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Fetch only pending (not yet approved) taskers.
 * Helpful for an "Approval queue" in the admin dashboard.
 */
async function listPendingTaskers() {
  return prisma.tasker.findMany({
    where: {
      isApproved: false,
      status: "PENDING",
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Fetch a single tasker by ID with all admin-relevant fields.
 */
async function getTaskerByIdForAdmin(taskerId) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.findUnique({
    where: { id },
  });
}

/**
 * Generic status update helper (kept for backwards compatibility).
 * In Phase 3 we prefer approveTasker / rejectTasker for clarity.
 */
async function updateTaskerStatus(taskerId, newStatus) {
  const allowedStatuses = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

  if (!allowedStatuses.includes(newStatus)) {
    const error = new Error(
      `Status must be one of: ${allowedStatuses.join(", ")}.`
    );
    error.code = "INVALID_STATUS";
    throw error;
  }

  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  const updated = await prisma.tasker.update({
    where: { id },
    data: { status: newStatus },
  });

  return updated;
}

/**
 * Approve a tasker:
 * - Mark as approved
 * - Set status to APPROVED
 * - Record approval time
 * - Optionally store internal notes
 */
async function approveTasker(taskerId, internalNotes) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.update({
    where: { id },
    data: {
      isApproved: true,
      status: "APPROVED",
      approvedAt: new Date(),
      rejectedReason: null,
      internalNotes: internalNotes ?? null,
    },
  });
}

/**
 * Reject a tasker:
 * - Mark as not approved
 * - Set status to REJECTED
 * - Store a human-readable rejection reason for admins
 * - Optionally store internal notes
 */
async function rejectTasker(taskerId, rejectedReason, internalNotes) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.update({
    where: { id },
    data: {
      isApproved: false,
      status: "REJECTED",
      approvedAt: null,
      rejectedReason: rejectedReason ?? null,
      internalNotes: internalNotes ?? null,
    },
  });
}

module.exports = {
  loginAdmin,
  listAllTaskers,
  listPendingTaskers,
  getTaskerByIdForAdmin,
  updateTaskerStatus,
  approveTasker,
  rejectTasker,
};


