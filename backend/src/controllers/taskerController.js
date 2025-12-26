// src/controllers/taskerController.js
// Tasker-related endpoints that require authentication

import path from "path";
import {
  getTaskerById,
  updateTaskerMedia,
} from "../services/taskerAuthService.js";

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
        status: tasker.status,
        isApproved: tasker.isApproved,
        canBid,
        profilePhotoUrl: tasker.profilePhotoUrl,
        idPhotoUrl: tasker.idPhotoUrl,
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
        selfieUrl: updatedTasker.selfieUrl,
        createdAt: updatedTasker.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in uploadTaskerMedia:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while uploading tasker media.",
    });
  }
}