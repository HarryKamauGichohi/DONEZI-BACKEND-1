// src/services/clientAuthService.js
// Business logic for Client authentication (ES Modules)

import bcrypt from "bcryptjs";
import prisma from "../utils/prisma.js";
import { generateToken } from "../utils/jwt.js";

// Number of bcrypt salt rounds
const BCRYPT_SALT_ROUNDS = 10;

/**
 * Create (sign up) a new client.
 */
export async function signupClient({ username, phoneNumber, password }) {
  // Check if username already exists
  const existingClient = await prisma.client.findUnique({
    where: { username },
  });

  if (existingClient) {
    const error = new Error("A client with this username already exists.");
    error.code = "USERNAME_IN_USE";
    throw error;
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // Create client
  const client = await prisma.client.create({
    data: {
      username,
      phoneNumber,
      passwordHash,
    },
  });

  return { client };
}

/**
 * Log in an existing client.
 */
export async function loginClient({ username, password }) {
  const client = await prisma.client.findUnique({
    where: { username },
  });

  if (!client) {
    const error = new Error("Invalid username or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, client.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid username or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const token = generateToken({ clientId: client.id, role: "CLIENT" });

  return { client, token };
}

/**
 * Fetch a single client by ID.
 */
export async function getClientById(clientId) {
  const id = typeof clientId === "string" ? parseInt(clientId, 10) : clientId;

  return prisma.client.findUnique({
    where: { id },
  });
}

/**
 * Get all tasks posted by a client.
 */
export async function getClientTasks(clientId) {
  const id = typeof clientId === "string" ? parseInt(clientId, 10) : clientId;

  return prisma.task.findMany({
    where: { clientId: id },
    include: {
      bids: {
        include: {
          tasker: {
            select: {
              id: true,
              fullName: true,
              profilePhotoUrl: true,
              valueSummary: true,
              reviews: true,
            },
          },
        },
      },
      assignedTasker: {
        select: {
          id: true,
          fullName: true,
          phoneNumber: true,
          profilePhotoUrl: true,
          valueSummary: true,
        },
      },
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Delete a client account and all associated data.
 */
export async function deleteClientAccount(clientId) {
  const id = typeof clientId === "string" ? parseInt(clientId, 10) : clientId;

  return prisma.$transaction(async (tx) => {
    // 1. Delete messages
    await tx.message.deleteMany({
      where: {
        OR: [
          { senderType: "CLIENT", senderId: id },
          { receiverType: "CLIENT", receiverId: id },
        ],
      },
    });

    // 2. Delete all tasks posted by this client
    // Note: We need to handle related Bids and Reviews first
    const clientTasks = await tx.task.findMany({
      where: { clientId: id },
      select: { id: true },
    });

    const taskIds = clientTasks.map((t) => t.id);

    if (taskIds.length > 0) {
      // 2a. Delete reviews for these tasks
      await tx.review.deleteMany({
        where: { taskId: { in: taskIds } },
      });

      // 2b. Delete bids for these tasks
      await tx.bid.deleteMany({
        where: { taskId: { in: taskIds } },
      });

      // 2c. Delete tasks
      await tx.task.deleteMany({
        where: { id: { in: taskIds } },
      });
    }

    // 3. Delete the client record
    return tx.client.delete({
      where: { id },
    });
  });
}
