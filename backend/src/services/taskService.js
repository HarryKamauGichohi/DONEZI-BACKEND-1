// src/services/taskService.js
// Core business logic for tasks & bids

import prisma from "../utils/prisma.js";

/**
 * Create a new task posted by a client (no login required).
 */
export async function createTask({
  category,
  originLocation,
  destination,
  urgency,
  description,
}) {
  return prisma.task.create({
    data: {
      category,
      originLocation,
      destination,
      urgency,
      description,
      // status defaults to OPEN via Prisma schema
    },
  });
}

/**
 * Fetch tasks for the task feed.
 */
export async function listTasks({ category, originLocation, urgency }) {
  const where = {};

  if (category) where.category = category;

  if (originLocation) {
    where.originLocation = {
      contains: originLocation,
      mode: "insensitive",
    };
  }

  if (urgency) where.urgency = urgency;

  return prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Create a bid from a tasker on a task.
 */
export async function createBid({ taskId, taskerId, price }) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    const err = new Error("Task not found.");
    err.code = "TASK_NOT_FOUND";
    throw err;
  }

  if (task.status !== "OPEN") {
    const err = new Error("Bids can only be placed on OPEN tasks.");
    err.code = "TASK_NOT_OPEN";
    throw err;
  }

  const existingBid = await prisma.bid.findUnique({
    where: {
      taskId_taskerId: { taskId, taskerId },
    },
  });

  if (existingBid) {
    const err = new Error("You have already placed a bid on this task.");
    err.code = "BID_ALREADY_EXISTS";
    throw err;
  }

  return prisma.bid.create({
    data: {
      taskId,
      taskerId,
      price,
    },
  });
}

/**
 * Fetch all bids for a task.
 */
export async function listBidsForTask(taskId) {
  return prisma.bid.findMany({
    where: { taskId },
    include: { tasker: true },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Assign a task to a bid.
 */
export async function assignTaskToBid({ taskId, bidId }) {
  const bid = await prisma.bid.findUnique({
    where: { id: bidId },
    include: {
      task: true,
      tasker: true,
    },
  });

  if (!bid || bid.taskId !== taskId) {
    const err = new Error("Bid not found for this task.");
    err.code = "BID_NOT_FOUND";
    throw err;
  }

  if (bid.task.status !== "OPEN") {
    const err = new Error("Only OPEN tasks can be assigned.");
    err.code = "TASK_NOT_OPEN";
    throw err;
  }

  const approved =
    bid.tasker?.status === "APPROVED" && bid.tasker?.isApproved === true;

  if (!approved) {
    const err = new Error(
      "This tasker is not approved and cannot be assigned tasks."
    );
    err.code = "TASKER_NOT_APPROVED";
    throw err;
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: { status: "ASSIGNED" },
  });

  return { task: updatedTask, bid };
}
