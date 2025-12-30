// src/services/taskService.js
// Core business logic for tasks & bids

import prisma from "../utils/prisma.js";

/**
 * Create a new task posted by a client.
 * clientId is optional for backward compatibility.
 * photoUrls is optional array of uploaded photo paths.
 */
export async function createTask({
  category,
  originLocation,
  destination,
  urgency,
  description,
  clientId,
  photoUrls,
  subcategory,
}) {
  return prisma.task.create({
    data: {
      category,
      subcategory,
      originLocation,
      destination,
      urgency,
      description,
      clientId: clientId || null,
      photoUrls: photoUrls || [],
      // status defaults to OPEN via Prisma schema
    },
  });
}

/**
 * Fetch tasks for the task feed.
 */
export async function listTasks({ search, category, originLocation, destination, urgency, dateFrom, dateTo }) {
  const where = {
    status: "OPEN" // Only show open tasks in the feed
  };

  if (category) where.category = category;

  if (search) {
    where.description = {
      contains: search,
      mode: "insensitive",
    };
  }

  if (originLocation) {
    where.originLocation = {
      contains: originLocation,
      mode: "insensitive",
    };
  }

  if (destination) {
    where.destination = {
      contains: destination,
      mode: "insensitive",
    };
  }

  if (urgency) where.urgency = urgency;

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  return prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      client: {
        select: {
          id: true,
          username: true,
        },
      },
      _count: {
        select: { bids: true },
      },
    },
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

/**
 * Update task status.
 * Used for:
 * - IN_PROGRESS: After payment is completed
 * - COMPLETED: When client marks task as done
 * 
 * This function validates the status transition:
 * - ASSIGNED -> IN_PROGRESS (after payment)
 * - IN_PROGRESS -> COMPLETED (task done)
 */
export async function updateTaskStatus({ taskId, status }) {
  // Validate status value
  const validStatuses = ["IN_PROGRESS", "COMPLETED"];
  if (!validStatuses.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    err.code = "INVALID_STATUS";
    throw err;
  }

  // Get current task
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    const err = new Error("Task not found.");
    err.code = "TASK_NOT_FOUND";
    throw err;
  }

  // Validate status transitions
  if (status === "IN_PROGRESS" && task.status !== "ASSIGNED") {
    const err = new Error("Task must be ASSIGNED before it can be IN_PROGRESS.");
    err.code = "INVALID_STATUS_TRANSITION";
    throw err;
  }

  if (status === "COMPLETED" && task.status !== "IN_PROGRESS") {
    const err = new Error("Task must be IN_PROGRESS before it can be COMPLETED.");
    err.code = "INVALID_STATUS_TRANSITION";
    throw err;
  }

  // Update the task status
  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: { status },
  });

  return updatedTask;
}

/**
 * Get all bids placed by a tasker.
 */
export async function getTaskerBids(taskerId) {
  return prisma.bid.findMany({
    where: { taskerId },
    include: {
      task: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get tasks assigned to a tasker (ASSIGNED or IN_PROGRESS status).
 */
export async function getTaskerAssignedTasks(taskerId) {
  return prisma.task.findMany({
    where: {
      assignedTaskerId: taskerId,
      status: { in: ["ASSIGNED", "IN_PROGRESS"] },
    },
    include: {
      client: {
        select: {
          id: true,
          username: true,
          phoneNumber: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get completed tasks for a tasker.
 */
export async function getTaskerCompletedTasks(taskerId) {
  return prisma.task.findMany({
    where: {
      assignedTaskerId: taskerId,
      status: "COMPLETED",
    },
    include: {
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Start a task (change status from ASSIGNED to IN_PROGRESS).
 */
export async function startTask(taskId, taskerId) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    const err = new Error("Task not found.");
    err.code = "TASK_NOT_FOUND";
    throw err;
  }

  if (task.assignedTaskerId !== taskerId) {
    const err = new Error("You are not assigned to this task.");
    err.code = "NOT_ASSIGNED";
    throw err;
  }

  if (task.status !== "ASSIGNED") {
    const err = new Error("Task must be ASSIGNED to start it.");
    err.code = "INVALID_STATUS";
    throw err;
  }

  return prisma.task.update({
    where: { id: taskId },
    data: { status: "IN_PROGRESS" },
  });
}
