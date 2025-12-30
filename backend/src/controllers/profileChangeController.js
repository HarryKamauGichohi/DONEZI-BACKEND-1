// src/controllers/profileChangeController.js
import * as profileChangeService from "../services/profileChangeService.js";

/**
 * POST /taskers/me/change-request
 * Create a profile change request for a tasker
 */
export async function handleTaskerChangeRequest(req, res) {
    try {
        const { taskerId } = req.user;
        const { fieldName, newValue } = req.body;

        if (!['email', 'phoneNumber', 'password'].includes(fieldName)) {
            return res.status(400).json({ message: "Invalid field name for change request." });
        }

        if (!newValue) {
            return res.status(400).json({ message: "New value is required." });
        }

        const request = await profileChangeService.createChangeRequest({
            userType: 'TASKER',
            userId: taskerId,
            fieldName,
            newValue,
        });

        return res.status(201).json({
            message: "Change request submitted and awaiting admin approval.",
            request,
        });
    } catch (error) {
        console.error("Error in handleTaskerChangeRequest:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while submitting change request.",
        });
    }
}

/**
 * POST /clients/me/change-request
 * Create a profile change request for a client
 */
export async function handleClientChangeRequest(req, res) {
    try {
        const { clientId } = req.user;
        const { fieldName, newValue } = req.body;

        if (!['email', 'phoneNumber', 'password', 'username'].includes(fieldName)) {
            return res.status(400).json({ message: "Invalid field name for change request." });
        }

        if (!newValue) {
            return res.status(400).json({ message: "New value is required." });
        }

        const request = await profileChangeService.createChangeRequest({
            userType: 'CLIENT',
            userId: clientId,
            fieldName,
            newValue,
        });

        return res.status(201).json({
            message: "Change request submitted and awaiting admin approval.",
            request,
        });
    } catch (error) {
        console.error("Error in handleClientChangeRequest:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while submitting change request.",
        });
    }
}

/**
 * GET /admin/change-requests
 * List all pending requests (Admin only)
 */
export async function handleListPendingRequests(req, res) {
    try {
        const requests = await profileChangeService.listPendingRequests();
        return res.status(200).json({
            message: "Pending change requests fetched successfully.",
            requests,
        });
    } catch (error) {
        console.error("Error in handleListPendingRequests:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while fetching change requests.",
        });
    }
}

/**
 * POST /admin/change-requests/:id/approve
 * Approve a request (Admin only)
 */
export async function handleApproveRequest(req, res) {
    try {
        const { id } = req.params;
        const { adminId } = req.user;

        const request = await profileChangeService.approveRequest(id, adminId);
        return res.status(200).json({
            message: "Change request approved and applied successfully.",
            request,
        });
    } catch (error) {
        console.error("Error in handleApproveRequest:", error);
        return res.status(500).json({
            message: error.message || "An unexpected error occurred while approving request.",
        });
    }
}

/**
 * POST /admin/change-requests/:id/reject
 * Reject a request (Admin only)
 */
export async function handleRejectRequest(req, res) {
    try {
        const { id } = req.params;
        const { adminId } = req.user;

        const request = await profileChangeService.rejectRequest(id, adminId);
        return res.status(200).json({
            message: "Change request rejected.",
            request,
        });
    } catch (error) {
        console.error("Error in handleRejectRequest:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while rejecting request.",
        });
    }
}
/**
 * GET /[taskers|clients]/me/change-requests
 * List change requests for the logged-in user
 */
export async function handleListUserRequests(req, res) {
    try {
        const userType = req.baseUrl.includes('tasker') ? 'TASKER' : 'CLIENT';
        const userId = userType === 'TASKER' ? req.user.taskerId : req.user.clientId;

        const requests = await profileChangeService.listUserRequests(userType, userId);
        return res.status(200).json({
            message: "Your change requests fetched successfully.",
            requests,
        });
    } catch (error) {
        console.error("Error in handleListUserRequests:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while fetching your change requests.",
        });
    }
}
