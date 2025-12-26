// src/controllers/taskerController.js
// This controller contains Tasker-related endpoints that require authentication.
// For Phase 1, we implement:
// - GET /taskers/me          -> fetch the current logged-in tasker
// - PATCH /taskers/me/media  -> upload profile photo, ID photo, and selfie

const {
  getTaskerById,
  updateTaskerMedia,
} = require("../services/taskerAuthService");
const path = require("path");

/**
 * GET /taskers/me
 * Requires a valid Tasker JWT (handled by authenticateTasker middleware).
 * Returns the current tasker's profile and status.
 */
async function getCurrentTasker(req, res) {
  try {
    // The authenticateTasker middleware puts the taskerId onto req.user.
    const taskerId = req.user.taskerId;

    // Fetch the full tasker record from the database.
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
        canBid, // FRONTEND: if this is false, block bidding and other marketplace actions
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
 * Allows a logged-in tasker to upload:
 * - profilePhoto
 * - idPhoto
 * - selfie
 *
 * Multer (configured in src/utils/upload.js) has already stored the files on disk.
 * Here we:
 * - read the file paths from req.files
 * - store the relative paths in the Tasker record
 */
async function uploadTaskerMedia(req, res) {
  try {
    const taskerId = req.user.taskerId;

    // req.files is populated by Multer's .fields() middleware.
    // Each key (profilePhoto, idPhoto, selfie) is an array of files.
    const files = req.files || {};

    // Helper to safely extract a relative path from a file object.
    const toRelativePath = (file) => {
      if (!file) return null;

      // file.path is an absolute or long path on disk.
      // We want a relative URL segment that the frontend can request via /uploads.
      // Example: convert "C:\...\uploads\123-profilePhoto.jpg" to "uploads/123-profilePhoto.jpg"
      const absolutePath = file.path;
      const uploadsIndex = absolutePath.lastIndexOf("uploads");

      if (uploadsIndex === -1) {
        // Fallback: just use the basename if we can't find "uploads" in the path.
        return path.join("uploads", path.basename(absolutePath)).replace(/\\/g, "/");
      }

      const relative = absolutePath.substring(uploadsIndex).replace(/\\/g, "/");
      return relative;
    };

    const profilePhotoFile = files.profilePhoto?.[0];
    const idPhotoFile = files.idPhoto?.[0];
    const selfieFile = files.selfie?.[0];

    const updatedTasker = await updateTaskerMedia(taskerId, {
      profilePhotoUrl: toRelativePath(profilePhotoFile),
      idPhotoUrl: toRelativePath(idPhotoFile),
      selfieUrl: toRelativePath(selfieFile),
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

module.exports = {
  getCurrentTasker,
  uploadTaskerMedia,
};

