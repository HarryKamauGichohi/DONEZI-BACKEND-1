// src/services/adminAuthService.js
// Business logic for Admin authentication and admin-only actions.

import bcrypt from "bcryptjs";          // compare admin passwords safely
import prisma from "../utils/prisma.js"; // shared Prisma client
import { generateToken } from "../utils/jwt.js"; // helper to create JWT tokens

/**
 * Log in an admin by email + password.
 */
async function loginAdmin({ email, password }) {
  console.log("[loginAdmin] Attempting login for email:", email);

  const admin = await prisma.admin.findUnique({
    where: { email },
  });

  console.log("[loginAdmin] Admin found:", admin ? `ID ${admin.id}` : "NOT FOUND");

  if (!admin) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  console.log("[loginAdmin] passwordHash exists:", !!admin.passwordHash);
  console.log("[loginAdmin] passwordHash starts with:", admin.passwordHash?.substring(0, 10) + "...");

  const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
  console.log("[loginAdmin] Password comparison result:", isPasswordValid);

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
 */
async function listAllTaskers({ search } = {}) {
  const where = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phoneNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  return prisma.tasker.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Fetch only pending taskers.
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
 * Fetch a single tasker by ID for admin.
 */
async function getTaskerByIdForAdmin(taskerId) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.findUnique({
    where: { id },
  });
}

/**
 * Update tasker status (legacy).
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

  return prisma.tasker.update({
    where: { id },
    data: { status: newStatus },
  });
}

/**
 * Approve a tasker.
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
 * Reject a tasker.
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

// ✅ ES MODULE EXPORTS (THIS FIXES YOUR ERROR)
export {
  loginAdmin,
  listAllTaskers,
  listPendingTaskers,
  getTaskerByIdForAdmin,
  updateTaskerStatus,
  approveTasker,
  rejectTasker,
};
