// src/controllers/adminController.js
// Admin-only endpoints: list taskers, review them, and approve/reject them.

import {
  listAllTaskers,
  listPendingTaskers,
  getTaskerByIdForAdmin,
  updateTaskerStatus,
  approveTasker,
  rejectTasker,
} from "../services/adminAuthService.js";

import {
  listAllClientsWithTasks,
  getClientHistory,
  updateClientSuspension,
  listAllTasksForAdmin,
  getTaskDetailsForAdmin,
  updateTaskControl,
  promoteTaskerToAdmin
} from "../services/adminService.js";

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
    idPhotoBackUrl: tasker.idPhotoBackUrl,
    selfieUrl: tasker.selfieUrl,
    approvedAt: tasker.approvedAt,
    rejectedReason: tasker.rejectedReason,
    internalNotes: tasker.internalNotes,
    serviceCategories: tasker.serviceCategories,
    proficientCategories: tasker.proficientCategories,
    portfolioUrls: tasker.portfolioUrls,
    createdAt: tasker.createdAt,
  };
}

/**
 * GET /admin/taskers
 */
async function getAllTaskers(req, res) {
  try {
    const { search } = req.query;
    const taskers = await listAllTaskers({ search });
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
 */
async function getTaskerDetails(req, res) {
  try {
    const { id } = req.params;
    const tasker = await getTaskerByIdForAdmin(id);

    if (!tasker) {
      return res.status(404).json({ message: "Tasker not found." });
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

/**
 * GET /admin/clients
 * List all clients and their tasks
 */
async function listAllClientsHandler(req, res) {
  try {
    const { search } = req.query;
    const clients = await listAllClientsWithTasks({ search });

    return res.status(200).json({
      message: "Clients fetched successfully.",
      clients,
    });
  } catch (error) {
    console.error("Error in listAllClientsHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching clients.",
    });
  }
}

/**
 * POST /admin/taskers/:id/promote
 * Promote a tasker to an admin record
 */
async function promoteTaskerHandler(req, res) {
  try {
    const { id } = req.params;

    const admin = await promoteTaskerToAdmin(Number(id));

    return res.status(200).json({
      message: "Tasker promoted to admin successfully.",
      admin: { id: admin.id, email: admin.email, createdAt: admin.createdAt },
    });
  } catch (error) {
    console.error("Error in promoteTaskerHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while promoting the tasker.",
    });
  }
}

// ✅ ES module exports (THIS FIXES YOUR ERROR)
export {
  getAllTaskers,
  getPendingTaskers,
  getTaskerDetails,
  changeTaskerStatus,
  approveTaskerHandler,
  rejectTaskerHandler,
  // New admin endpoints
  listAllClientsHandler,
  promoteTaskerHandler,
  // New handlers
  getClientHistoryHandler,
  updateClientSuspensionHandler,
  getAllTasksHandler,
  getTaskDetailsHandler,
  updateTaskControlHandler,
};

/**
 * GET /admin/clients/:id/history
 */
async function getClientHistoryHandler(req, res) {
  try {
    const { id } = req.params;
    const history = await getClientHistory(id);

    if (!history) {
      return res.status(404).json({ message: "Client not found." });
    }

    return res.status(200).json({
      message: "Client history fetched successfully.",
      client: history,
    });
  } catch (error) {
    console.error("Error in getClientHistoryHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching client history.",
    });
  }
}

/**
 * PATCH /admin/clients/:id/suspension
 */
async function updateClientSuspensionHandler(req, res) {
  try {
    const { id } = req.params;
    const { isSuspended } = req.body;

    const updated = await updateClientSuspension(id, isSuspended);

    return res.status(200).json({
      message: `Client ${isSuspended ? "suspended" : "reactivated"} successfully.`,
      client: updated,
    });
  } catch (error) {
    console.error("Error in updateClientSuspensionHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating client suspension.",
    });
  }
}

/**
 * GET /admin/tasks
 */
async function getAllTasksHandler(req, res) {
  try {
    const {
      status,
      category,
      search,
      clientId,
      originLocation,
      destination,
      dateFrom,
      dateTo
    } = req.query;

    const tasks = await listAllTasksForAdmin({
      status,
      category,
      search,
      clientId,
      originLocation,
      destination,
      dateFrom,
      dateTo
    });

    return res.status(200).json({
      message: "Tasks fetched successfully.",
      tasks,
    });
  } catch (error) {
    console.error("Error in getAllTasksHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching tasks.",
    });
  }
}

/**
 * GET /admin/tasks/:id
 */
async function getTaskDetailsHandler(req, res) {
  try {
    const { id } = req.params;
    const task = await getTaskDetailsForAdmin(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.status(200).json({
      message: "Task details fetched successfully.",
      task,
    });
  } catch (error) {
    console.error("Error in getTaskDetailsHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching task details.",
    });
  }
}

/**
 * PATCH /admin/tasks/:id/control
 */
async function updateTaskControlHandler(req, res) {
  try {
    const { id } = req.params;
    const { isBlockedFromBidding, status } = req.body;

    const updated = await updateTaskControl(id, { isBlockedFromBidding, status });

    return res.status(200).json({
      message: "Task control updated successfully.",
      task: updated,
    });
  } catch (error) {
    console.error("Error in updateTaskControlHandler:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating task control.",
    });
  }
}

