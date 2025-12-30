import prisma from "../utils/prisma.js";
import bcrypt from "bcryptjs";

const ADMIN_PASSWORD_SALT_ROUNDS = 10;

/**
 * List all clients with their tasks (latest first)
 */
export async function listAllClientsWithTasks({ search } = {}) {
  const where = {};

  if (search) {
    where.OR = [
      { username: { contains: search, mode: 'insensitive' } },
      { phoneNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  return prisma.client.findMany({
    where,
    include: {
      tasks: {
        include: {
          bids: true,
          assignedTasker: true,
          review: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get detailed history for a single client
 */
export async function getClientHistory(clientId) {
  return prisma.client.findUnique({
    where: { id: Number(clientId) },
    include: {
      tasks: {
        include: {
          bids: {
            include: {
              tasker: {
                select: { id: true, fullName: true, email: true }
              }
            }
          },
          assignedTasker: {
            select: { id: true, fullName: true, email: true }
          },
          review: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

/**
 * Suspend or reactivate a client
 */
export async function updateClientSuspension(clientId, isSuspended) {
  return prisma.client.update({
    where: { id: Number(clientId) },
    data: { isSuspended },
  });
}

/**
 * List all tasks with advanced filtering
 */
export async function listAllTasksForAdmin({
  status,
  category,
  search,
  clientId,
  originLocation,
  destination,
  dateFrom,
  dateTo
} = {}) {
  const where = {};

  if (status) where.status = status;
  if (category) where.category = category;
  if (clientId) where.clientId = Number(clientId);

  if (search) {
    where.description = { contains: search, mode: 'insensitive' };
  }

  if (originLocation) {
    where.originLocation = { contains: originLocation, mode: 'insensitive' };
  }

  if (destination) {
    where.destination = { contains: destination, mode: 'insensitive' };
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  return prisma.task.findMany({
    where,
    include: {
      client: {
        select: { id: true, username: true }
      },
      assignedTasker: {
        select: { id: true, fullName: true }
      },
      _count: {
        select: { bids: true }
      }
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get full task details for Admin
 */
export async function getTaskDetailsForAdmin(taskId) {
  return prisma.task.findUnique({
    where: { id: Number(taskId) },
    include: {
      client: true,
      assignedTasker: true,
      bids: {
        include: {
          tasker: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phoneNumber: true,
              profilePhotoUrl: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: "desc" }
      },
      review: true
    }
  });
}

/**
 * Update task control flags (blocked from bidding, suspended, removed)
 */
export async function updateTaskControl(taskId, { isBlockedFromBidding, status }) {
  const data = {};
  if (isBlockedFromBidding !== undefined) data.isBlockedFromBidding = isBlockedFromBidding;
  if (status !== undefined) data.status = status;

  return prisma.task.update({
    where: { id: Number(taskId) },
    data
  });
}

/**
 * Promote a tasker to an Admin record.
 * Creates an Admin entry using the tasker's email and password hash.
 * If admin already exists, updates the password hash to match tasker's current password.
 * Returns admin record on success.
 */
export async function promoteTaskerToAdmin(taskerId) {
  console.log("[promoteTaskerToAdmin] Promoting tasker ID:", taskerId);

  const tasker = await prisma.tasker.findUnique({ where: { id: taskerId } });

  if (!tasker) {
    const error = new Error("Tasker not found");
    error.code = "TASKER_NOT_FOUND";
    throw error;
  }

  console.log("[promoteTaskerToAdmin] Tasker found:", tasker.email);
  console.log("[promoteTaskerToAdmin] Tasker passwordHash exists:", !!tasker.passwordHash);
  console.log("[promoteTaskerToAdmin] Tasker passwordHash starts with:", tasker.passwordHash?.substring(0, 10) + "...");

  // Check if an admin already exists with that email
  const existing = await prisma.admin.findUnique({ where: { email: tasker.email } });

  if (existing) {
    console.log("[promoteTaskerToAdmin] Admin already exists with ID:", existing.id);
    // Update the password hash to match the tasker's current password
    // This ensures the tasker can login as admin with their tasker credentials
    const updated = await prisma.admin.update({
      where: { id: existing.id },
      data: { passwordHash: tasker.passwordHash },
    });
    console.log("[promoteTaskerToAdmin] Updated admin password hash to match tasker");
    return updated;
  }

  // Use the tasker's existing password hash
  // This allows them to login as admin with their tasker password
  const admin = await prisma.admin.create({
    data: {
      email: tasker.email,
      passwordHash: tasker.passwordHash,
    },
  });

  console.log("[promoteTaskerToAdmin] Created new admin with ID:", admin.id);
  console.log("[promoteTaskerToAdmin] Admin passwordHash starts with:", admin.passwordHash?.substring(0, 10) + "...");

  return admin;
}
