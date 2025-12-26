// src/controllers/adminController.js
// Admin-only endpoints: list taskers, review them, and approve/reject them.

const {
  listAllTaskers,
  listPendingTaskers,
  getTaskerByIdForAdmin,
  updateTaskerStatus,
  approveTasker,
  rejectTasker,
} = require("../services/adminAuthService");

/**
 * Helper: shape tasker data for admin responses (includes approval info).
 */
function formatTaskerForAdmin(tasker) {
  const isApproved = tasker.isApproved === true && tasker.status === "APPROVED";

  return {
    id: tasker.id,
    fullName: tasker.fullName,
    email: tasker.email,
    phoneNumber: tasker.phoneNumber,
    valueSummary: tasker.valueSummary,
    status: tasker.status,
    isApproved: tasker.isApproved,
    canBid: isApproved,
    profilePhotoUrl: tasker.profilePhotoUrl,
    idPhotoUrl: tasker.idPhotoUrl,
    selfieUrl: tasker.selfieUrl,
    approvedAt: tasker.approvedAt,
    rejectedReason: tasker.rejectedReason,
    internalNotes: tasker.internalNotes,
    createdAt: tasker.createdAt,
  };
}

/**
 * GET /admin/taskers
 * Returns all taskers so the admin can review their status.
 */
async function getAllTaskers(req, res) {
  try {
    const taskers = await listAllTaskers();
    const response = taskers.map(formatTaskerForAdmin);

    return res.status(200).json({
      message: "Taskers fetched successfully.",
      taskers: response,
    });
  } catch (error) {
    console.error("Error in getAllTaskers:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching taskers.",
    });
  }
}

/**
 * GET /admin/taskers/pending
 * Returns only taskers whose accounts are still under review.
 */
async function getPendingTaskers(req, res) {
  try {
    const taskers = await listPendingTaskers();
    const response = taskers.map(formatTaskerForAdmin);

    return res.status(200).json({
      message: "Pending taskers fetched successfully.",
      taskers: response,
    });
  } catch (error) {
    console.error("Error in getPendingTaskers:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching pending taskers.",
    });
  }
}

/**
 * GET /admin/taskers/:id
 * Returns full details for a single tasker (for the admin review screen).
 */
async function getTaskerDetails(req, res) {
  try {
    const { id } = req.params;
    const tasker = await getTaskerByIdForAdmin(id);

    if (!tasker) {
      return res.status(404).json({
        message: "Tasker not found.",
      });
    }

    return res.status(200).json({
      message: "Tasker fetched successfully.",
      tasker: formatTaskerForAdmin(tasker),
    });
  } catch (error) {
    console.error("Error in getTaskerDetails:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching the tasker.",
    });
  }
}

/**
 * PATCH /admin/taskers/:id/status
 * (Legacy endpoint) Allows an admin to update a tasker's status directly.
 * In Phase 3 we prefer the more explicit approve/reject endpoints below.
 */
async function changeTaskerStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message:
          "status is required (e.g. APPROVED, REJECTED, SUSPENDED, PENDING).",
      });
    }

    const updated = await updateTaskerStatus(id, status);

    return res.status(200).json({
      message: "Tasker status updated successfully.",
      tasker: formatTaskerForAdmin(updated),
    });
  } catch (error) {
    if (error.code === "INVALID_STATUS") {
      return res.status(400).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in changeTaskerStatus:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating tasker status.",
    });
  }
}

/**
 * POST /admin/taskers/:id/approve
 * Approves a tasker and allows them to bid on tasks.
 * Optional body: { "internalNotes": "Good documentation, verified ID" }
 */
async function approveTaskerHandler(req, res) {
  try {
    const { id } = req.params;
    const { internalNotes } = req.body || {};

    const updated = await approveTasker(id, internalNotes);

    return res.status(200).json({
      message: "Tasker approved successfully.",
      tasker: formatTaskerForAdmin(updated),
    });
  } catch (error) {
    console.error("Error in approveTaskerHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while approving the tasker.",
    });
  }
}

/**
 * POST /admin/taskers/:id/reject
 * Rejects a tasker and prevents them from bidding.
 * Body expects: { "rejectedReason": "ID document unclear", "internalNotes": "Optional notes" }
 */
async function rejectTaskerHandler(req, res) {
  try {
    const { id } = req.params;
    const { rejectedReason, internalNotes } = req.body || {};

    const updated = await rejectTasker(id, rejectedReason, internalNotes);

    return res.status(200).json({
      message: "Tasker rejected successfully.",
      tasker: formatTaskerForAdmin(updated),
    });
  } catch (error) {
    console.error("Error in rejectTaskerHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while rejecting the tasker.",
    });
  }
}

module.exports = {
  getAllTaskers,
  getPendingTaskers,
  getTaskerDetails,
  changeTaskerStatus,
  approveTaskerHandler,
  rejectTaskerHandler,
};

