// src/services/taskService.js
// This "service" file contains the core business logic for:
// - creating tasks (client posts a job, no account required)
// - fetching tasks (for taskers to see the task feed)
// - creating bids (taskers apply to tasks)
// - fetching bids for a task
// - assigning a task to a bid and updating task status

const prisma = require("../utils/prisma");

/**
 * Create a new task posted by a client (no login required).
 */
async function createTask({ category, originLocation, destination, urgency, description }) {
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
 * Optional filters:
 * - category
 * - originLocation (simple contains match)
 * - urgency
 */
async function listTasks({ category, originLocation, urgency }) {
  const where = {};

  if (category) {
    where.category = category;
  }
  if (originLocation) {
    // Simple "contains" filter so taskers can search by area name or part of an address.
    where.originLocation = {
      contains: originLocation,
      mode: "insensitive",
    };
  }
  if (urgency) {
    where.urgency = urgency;
  }

  return prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Create a bid from a tasker on a specific task.
 * Enforces one bid per tasker per task.
 */
async function createBid({ taskId, taskerId, price }) {
  // Ensure the task exists and is still OPEN.
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    const error = new Error("Task not found.");
    error.code = "TASK_NOT_FOUND";
    throw error;
  }

  if (task.status !== "OPEN") {
    const error = new Error("Bids can only be placed on OPEN tasks.");
    error.code = "TASK_NOT_OPEN";
    throw error;
  }

  // Check if this tasker already placed a bid on this task.
  const existingBid = await prisma.bid.findUnique({
    where: {
      taskId_taskerId: {
        taskId,
        taskerId,
      },
    },
  });

  if (existingBid) {
    const error = new Error("You have already placed a bid on this task.");
    error.code = "BID_ALREADY_EXISTS";
    throw error;
  }

  // Create the new bid.
  const bid = await prisma.bid.create({
    data: {
      taskId,
      taskerId,
      price,
    },
  });

  return bid;
}

/**
 * Fetch all bids for a given task, including basic tasker info.
 */
async function listBidsForTask(taskId) {
  return prisma.bid.findMany({
    where: { taskId },
    include: {
      tasker: true, // we need name, photo, valueSummary, etc.
    },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Assign a task to a specific bid and update the task status.
 * - Only possible when the task is OPEN.
 * - Sets the task status to ASSIGNED.
 */
async function assignTaskToBid({ taskId, bidId }) {
  // Ensure the bid belongs to the given task and load related data.
  const bid = await prisma.bid.findUnique({
    where: { id: bidId },
    include: {
      task: true,
      tasker: true,
    },
  });

  if (!bid || bid.taskId !== taskId) {
    const error = new Error("Bid not found for this task.");
    error.code = "BID_NOT_FOUND";
    throw error;
  }

  if (bid.task.status !== "OPEN") {
    const error = new Error("Only OPEN tasks can be assigned.");
    error.code = "TASK_NOT_OPEN";
    throw error;
  }

  // SECURITY: Do not allow assigning work to an unapproved tasker.
  const taskerApproved =
    bid.tasker &&
    bid.tasker.status === "APPROVED" &&
    bid.tasker.isApproved === true;

  if (!taskerApproved) {
    const error = new Error(
      "This tasker is not approved and cannot be assigned tasks."
    );
    error.code = "TASKER_NOT_APPROVED";
    throw error;
  }

  // For simplicity, we only change the task's status to ASSIGNED here.
  // In a later phase you could add fields like assignedTaskerId or selectedBidId.
  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: "ASSIGNED",
    },
  });

  return {
    task: updatedTask,
    bid,
  };
}

module.exports = {
  createTask,
  listTasks,
  createBid,
  listBidsForTask,
  assignTaskToBid,
};


