// src/controllers/taskerController.js
// Tasker-related endpoints that require authentication

import path from "path";
import {
  getTaskerById,
  updateTaskerMedia,
  updateTaskerProfile,
  deleteTaskerAccount,
} from "../services/taskerAuthService.js";
import {
  getTaskerBids,
  getTaskerAssignedTasks,
  getTaskerCompletedTasks,
  startTask,
} from "../services/taskService.js";

/**
 * GET /taskers/me
 */
export async function getCurrentTasker(req, res) {
  try {
    const taskerId = req.user.taskerId;

    const tasker = await getTaskerById(taskerId);

    if (!tasker) {
      return res.status(404).json({
        message: "Tasker not found.",
      });
    }

    const canBid =
      tasker.status === "APPROVED" && tasker.isApproved === true;

    return res.status(200).json({
      message: "Current tasker profile fetched successfully.",
      tasker: {
        id: tasker.id,
        fullName: tasker.fullName,
        email: tasker.email,
        phoneNumber: tasker.phoneNumber,
        valueSummary: tasker.valueSummary,
        proficientCategories: tasker.proficientCategories,
        transportMethod: tasker.transportMethod,
        areasCovered: tasker.areasCovered,
        excludedCategories: tasker.excludedCategories,
        isAvailable: tasker.isAvailable,
        status: tasker.status,
        isApproved: tasker.isApproved,
        approvedAt: tasker.approvedAt,
        canBid,
        profilePhotoUrl: tasker.profilePhotoUrl,
        idPhotoUrl: tasker.idPhotoUrl,
        idPhotoBackUrl: tasker.idPhotoBackUrl,
        selfieUrl: tasker.selfieUrl,
        createdAt: tasker.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in getCurrentTasker:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching the tasker profile.",
    });
  }
}

/**
 * PATCH /taskers/me/media
 */
export async function uploadTaskerMedia(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const files = req.files || {};

    // Debug logging
    console.log("uploadTaskerMedia called for taskerId:", taskerId);
    console.log("Files received:", Object.keys(files));
    console.log("File details:", JSON.stringify(Object.keys(files).map(key => ({
      field: key,
      filename: files[key]?.[0]?.filename,
      path: files[key]?.[0]?.path
    })), null, 2));

    const toRelativePath = (file) => {
      if (!file) return null;

      const absolutePath = file.path;
      const uploadsIndex = absolutePath.lastIndexOf("uploads");

      if (uploadsIndex === -1) {
        return path
          .join("uploads", path.basename(absolutePath))
          .replace(/\\/g, "/");
      }

      return absolutePath
        .substring(uploadsIndex)
        .replace(/\\/g, "/");
    };

    const updatedTasker = await updateTaskerMedia(taskerId, {
      profilePhotoUrl: toRelativePath(files.profilePhoto?.[0]),
      idPhotoUrl: toRelativePath(files.idPhoto?.[0]),
      idPhotoBackUrl: toRelativePath(files.idPhotoBack?.[0]),
      selfieUrl: toRelativePath(files.selfie?.[0]),
    });

    const canBid =
      updatedTasker.status === "APPROVED" &&
      updatedTasker.isApproved === true;

    return res.status(200).json({
      message: "Tasker media updated successfully.",
      tasker: {
        id: updatedTasker.id,
        fullName: updatedTasker.fullName,
        email: updatedTasker.email,
        phoneNumber: updatedTasker.phoneNumber,
        valueSummary: updatedTasker.valueSummary,
        status: updatedTasker.status,
        isApproved: updatedTasker.isApproved,
        canBid,
        profilePhotoUrl: updatedTasker.profilePhotoUrl,
        idPhotoUrl: updatedTasker.idPhotoUrl,
        idPhotoBackUrl: updatedTasker.idPhotoBackUrl,
        selfieUrl: updatedTasker.selfieUrl,
        createdAt: updatedTasker.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in uploadTaskerMedia:", error);
    console.error("Error stack:", error.stack);
    console.error("Error message:", error.message);
    return res.status(500).json({
      message: "An unexpected error occurred while uploading tasker media.",
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined,
    });
  }
}

/**
 * PATCH /taskers/me
 * Update tasker profile (valueSummary, isAvailable, excludedCategories, etc.)
 */
export async function updateCurrentTaskerProfile(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const { valueSummary, isAvailable, excludedCategories, transportMethod, areasCovered } = req.body;

    const updatedTasker = await updateTaskerProfile(taskerId, {
      valueSummary,
      isAvailable,
      excludedCategories,
      transportMethod,
      areasCovered,
    });

    const canBid =
      updatedTasker.status === "APPROVED" &&
      updatedTasker.isApproved === true;

    return res.status(200).json({
      message: "Tasker profile updated successfully.",
      tasker: {
        id: updatedTasker.id,
        fullName: updatedTasker.fullName,
        email: updatedTasker.email,
        phoneNumber: updatedTasker.phoneNumber,
        valueSummary: updatedTasker.valueSummary,
        transportMethod: updatedTasker.transportMethod,
        areasCovered: updatedTasker.areasCovered,
        excludedCategories: updatedTasker.excludedCategories,
        isAvailable: updatedTasker.isAvailable,
        status: updatedTasker.status,
        isApproved: updatedTasker.isApproved,
        canBid,
        profilePhotoUrl: updatedTasker.profilePhotoUrl,
        idPhotoUrl: updatedTasker.idPhotoUrl,
        idPhotoBackUrl: updatedTasker.idPhotoBackUrl,
        selfieUrl: updatedTasker.selfieUrl,
        approvedAt: updatedTasker.approvedAt,
        createdAt: updatedTasker.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in updateCurrentTaskerProfile:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating tasker profile.",
    });
  }
}

/**
 * GET /taskers/me/bids
 * Get all bids placed by the current tasker
 */
export async function getMyBids(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const bids = await getTaskerBids(taskerId);

    return res.status(200).json({
      message: "Bids fetched successfully.",
      bids: bids.map((bid) => ({
        id: bid.id,
        price: bid.price,
        createdAt: bid.createdAt,
        task: {
          id: bid.task.id,
          category: bid.task.category,
          originLocation: bid.task.originLocation,
          destination: bid.task.destination,
          urgency: bid.task.urgency,
          description: bid.task.description,
          status: bid.task.status,
          createdAt: bid.task.createdAt,
        },
      })),
    });
  } catch (error) {
    console.error("Error in getMyBids:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching bids.",
    });
  }
}

/**
 * GET /taskers/me/current-tasks
 * Get tasks that are IN_PROGRESS for the current tasker
 */
export async function getMyCurrentTasks(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const tasks = await getTaskerAssignedTasks(taskerId);

    // Filter to only IN_PROGRESS tasks
    const currentTasks = tasks.filter((t) => t.status === "IN_PROGRESS");

    return res.status(200).json({
      message: "Current tasks fetched successfully.",
      tasks: currentTasks.map((task) => ({
        id: task.id,
        category: task.category,
        originLocation: task.originLocation,
        destination: task.destination,
        urgency: task.urgency,
        description: task.description,
        status: task.status,
        createdAt: task.createdAt,
        client: task.client,
      })),
    });
  } catch (error) {
    console.error("Error in getMyCurrentTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching current tasks.",
    });
  }
}

/**
 * GET /taskers/me/pending-tasks
 * Get tasks that are ASSIGNED but not started (waiting to start)
 */
export async function getMyPendingTasks(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const tasks = await getTaskerAssignedTasks(taskerId);

    // Filter to only ASSIGNED tasks (not yet started)
    const pendingTasks = tasks.filter((t) => t.status === "ASSIGNED");

    return res.status(200).json({
      message: "Pending tasks fetched successfully.",
      tasks: pendingTasks.map((task) => ({
        id: task.id,
        category: task.category,
        originLocation: task.originLocation,
        destination: task.destination,
        urgency: task.urgency,
        description: task.description,
        status: task.status,
        createdAt: task.createdAt,
        client: task.client,
      })),
    });
  } catch (error) {
    console.error("Error in getMyPendingTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching pending tasks.",
    });
  }
}

/**
 * GET /taskers/me/completed-tasks
 * Get completed tasks for the current tasker
 */
export async function getMyCompletedTasks(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const tasks = await getTaskerCompletedTasks(taskerId);

    return res.status(200).json({
      message: "Completed tasks fetched successfully.",
      tasks: tasks.map((task) => ({
        id: task.id,
        category: task.category,
        originLocation: task.originLocation,
        destination: task.destination,
        urgency: task.urgency,
        description: task.description,
        status: task.status,
        createdAt: task.createdAt,
        review: task.review
          ? {
            id: task.review.id,
            rating: task.review.rating,
            comment: task.review.comment,
            createdAt: task.review.createdAt,
          }
          : null,
      })),
    });
  } catch (error) {
    console.error("Error in getMyCompletedTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching completed tasks.",
    });
  }
}

/**
 * POST /taskers/me/tasks/:taskId/start
 * Start a task (change from ASSIGNED to IN_PROGRESS)
 */
export async function handleStartTask(req, res) {
  try {
    const taskerId = req.user.taskerId;
    const taskId = parseInt(req.params.taskId, 10);

    const updatedTask = await startTask(taskId, taskerId);

    return res.status(200).json({
      message: "Task started successfully.",
      task: {
        id: updatedTask.id,
        category: updatedTask.category,
        originLocation: updatedTask.originLocation,
        destination: updatedTask.destination,
        urgency: updatedTask.urgency,
        description: updatedTask.description,
        status: updatedTask.status,
        createdAt: updatedTask.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in handleStartTask:", error);

    if (error.code === "TASK_NOT_FOUND") {
      return res.status(404).json({ message: error.message, code: error.code });
    }
    if (error.code === "NOT_ASSIGNED") {
      return res.status(403).json({ message: error.message, code: error.code });
    }
    if (error.code === "INVALID_STATUS") {
      return res.status(400).json({ message: error.message, code: error.code });
    }

    return res.status(500).json({
      message: "An unexpected error occurred while starting the task.",
    });
  }
}

/**
 * DELETE /taskers/me
 */
export async function handleDeleteTaskerAccount(req, res) {
  try {
    const taskerId = req.user.taskerId;

    await deleteTaskerAccount(taskerId);

    return res.status(200).json({
      message: "Tasker account and all associated data deleted successfully.",
    });
  } catch (error) {
    console.error("Error in handleDeleteTaskerAccount:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while deleting your tasker account.",
    });
  }
}