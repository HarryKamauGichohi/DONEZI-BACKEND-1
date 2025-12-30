// src/controllers/taskController.js

import {
  createTask,
  listTasks,
  createBid,
  listBidsForTask,
  assignTaskToBid,
  updateTaskStatus,
} from "../services/taskService.js";

import { getTaskerById } from "../services/taskerAuthService.js";

/**
 * POST /tasks (unauthenticated - backward compatibility)
 */
export async function handleCreateTask(req, res) {
  try {
    const { category, subcategory, originLocation, destination, urgency, description } =
      req.body;

    if (!category || !originLocation || !urgency || !description) {
      return res.status(400).json({
        message:
          "category, originLocation, urgency, and description are required.",
      });
    }

    const task = await createTask({
      category,
      originLocation,
      destination,
      urgency,
      description,
      subcategory,
    });

    return res.status(201).json({
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    console.error("Error in handleCreateTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while creating the task.",
    });
  }
}

/**
 * POST /tasks/client (authenticated - links task to client)
 * Supports multipart/form-data for photo uploads
 */
export async function handleCreateTaskAsClient(req, res) {
  try {
    const clientId = req.user.clientId;
    const { category, subcategory, originLocation, destination, urgency, description } =
      req.body;

    if (!category || !originLocation || !urgency || !description) {
      return res.status(400).json({
        message:
          "category, originLocation, urgency, and description are required.",
      });
    }

    // Process uploaded photos if any
    let photoUrls = [];
    if (req.files && req.files.length > 0) {
      photoUrls = req.files.map((file) => {
        // Extract relative path from absolute path
        const absolutePath = file.path;
        const uploadsIndex = absolutePath.lastIndexOf("uploads");
        if (uploadsIndex === -1) {
          return "uploads/" + file.filename;
        }
        return absolutePath.substring(uploadsIndex).replace(/\\/g, "/");
      });
    }

    const task = await createTask({
      category,
      originLocation,
      destination,
      urgency,
      description,
      clientId,
      photoUrls,
      subcategory,
    });

    return res.status(201).json({
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    console.error("Error in handleCreateTaskAsClient:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while creating the task.",
    });
  }
}

/**
 * GET /tasks
 */
export async function handleListTasks(req, res) {
  try {
    const {
      search,
      category,
      originLocation,
      destination,
      urgency,
      dateFrom,
      dateTo
    } = req.query;

    const tasks = await listTasks({
      search,
      category,
      originLocation,
      destination,
      urgency,
      dateFrom,
      dateTo
    });

    return res.status(200).json({
      message: "Tasks fetched successfully.",
      tasks,
    });
  } catch (error) {
    console.error("Error in handleListTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching tasks.",
    });
  }
}

/**
 * POST /tasks/:taskId/bids
 */
export async function handleCreateBid(req, res) {
  try {
    const taskerId = req.user.taskerId;

    const tasker = await getTaskerById(taskerId);
    const isApproved =
      tasker && tasker.status === "APPROVED" && tasker.isApproved === true;

    if (!isApproved) {
      return res.status(403).json({
        message: "Your account is still under review. You cannot bid yet.",
        code: "TASKER_NOT_APPROVED",
      });
    }

    const { taskId } = req.params;
    const { price } = req.body;

    if (price == null || Number(price) <= 0) {
      return res.status(400).json({ message: "price must be positive." });
    }

    const bid = await createBid({
      taskId: Number(taskId),
      taskerId,
      price: Number(price),
    });

    return res.status(201).json({
      message: "Bid placed successfully.",
      bid,
    });
  } catch (error) {
    console.error("Error in handleCreateBid:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while placing the bid.",
    });
  }
}

/**
 * GET /tasks/:taskId/bids
 */
export async function handleListBidsForTask(req, res) {
  try {
    const bids = await listBidsForTask(Number(req.params.taskId));

    return res.status(200).json({
      message: "Bids fetched successfully.",
      bids,
    });
  } catch (error) {
    console.error("Error in handleListBidsForTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching bids.",
    });
  }
}

/**
 * POST /tasks/:taskId/assign
 */
export async function handleAssignTask(req, res) {
  try {
    const result = await assignTaskToBid({
      taskId: Number(req.params.taskId),
      bidId: Number(req.body.bidId),
    });

    return res.status(200).json({
      message: "Task assigned successfully.",
      task: result.task,
      selectedBid: result.bid,
    });
  } catch (error) {
    console.error("Error in handleAssignTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while assigning the task.",
    });
  }
}

/**
 * PATCH /tasks/:taskId/status
 * 
 * Updates task status. Used for:
 * - IN_PROGRESS: After payment is completed
 * - COMPLETED: When client marks task as done
 * 
 * Request body: { status: "IN_PROGRESS" | "COMPLETED" }
 */
export async function handleUpdateTaskStatus(req, res) {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    // Validate status is provided
    if (!status) {
      return res.status(400).json({
        message: "status is required (IN_PROGRESS or COMPLETED).",
      });
    }

    const task = await updateTaskStatus({
      taskId: Number(taskId),
      status,
    });

    return res.status(200).json({
      message: "Task status updated successfully.",
      task,
    });
  } catch (error) {
    // Handle specific error codes
    if (error.code === "INVALID_STATUS") {
      return res.status(400).json({
        message: error.message,
        code: error.code,
      });
    }
    if (error.code === "TASK_NOT_FOUND") {
      return res.status(404).json({
        message: error.message,
        code: error.code,
      });
    }
    if (error.code === "INVALID_STATUS_TRANSITION") {
      return res.status(400).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleUpdateTaskStatus:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating task status.",
    });
  }
}
