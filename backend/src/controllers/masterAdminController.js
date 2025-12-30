// src/controllers/masterAdminController.js
import * as masterAdminService from "../services/masterAdminService.js";

/**
 * GET /admin/admins
 * List all admins (Master Admin only)
 */
export async function handleGetAllAdmins(req, res) {
    try {
        const admins = await masterAdminService.listAllAdmins();
        return res.status(200).json({
            message: "Admins fetched successfully.",
            admins,
        });
    } catch (error) {
        console.error("Error in handleGetAllAdmins:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while fetching admins.",
        });
    }
}

/**
 * PATCH /admin/admins/:id/suspend
 * Suspend an admin (Master Admin only)
 */
export async function handleSuspendAdmin(req, res) {
    try {
        const { id } = req.params;
        const { suspendedUntil } = req.body;

        if (!suspendedUntil) {
            return res.status(400).json({ message: "suspendedUntil date is required." });
        }

        const updated = await masterAdminService.suspendAdmin(id, suspendedUntil);
        return res.status(200).json({
            message: "Admin suspended successfully.",
            admin: updated,
        });
    } catch (error) {
        console.error("Error in handleSuspendAdmin:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while suspending the admin.",
        });
    }
}

/**
 * PATCH /admin/admins/:id/block
 * Permanently block an admin (Master Admin only)
 */
export async function handleBlockAdmin(req, res) {
    try {
        const { id } = req.params;
        const updated = await masterAdminService.blockAdmin(id);
        return res.status(200).json({
            message: "Admin blocked successfully.",
            admin: updated,
        });
    } catch (error) {
        console.error("Error in handleBlockAdmin:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while blocking the admin.",
        });
    }
}

/**
 * PATCH /admin/admins/:id/unblock
 * Reactivate an admin account (Master Admin only)
 */
export async function handleUnblockAdmin(req, res) {
    try {
        const { id } = req.params;
        const updated = await masterAdminService.unblockAdmin(id);
        return res.status(200).json({
            message: "Admin reactivated successfully.",
            admin: updated,
        });
    } catch (error) {
        console.error("Error in handleUnblockAdmin:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while reactivating the admin.",
        });
    }
}

/**
 * PATCH /admin/me/credentials
 * Master admin updates their own credentials
 */
export async function handleUpdateOwnCredentials(req, res) {
    try {
        const { adminId } = req.user; // From auth middleware
        const { email, password } = req.body;

        if (!email && !password) {
            return res.status(400).json({ message: "Email or password is required." });
        }

        const updated = await masterAdminService.updateMasterAdminCredentials(adminId, { email, password });

        return res.status(200).json({
            message: "Credentials updated successfully.",
            admin: { id: updated.id, email: updated.email },
        });
    } catch (error) {
        console.error("Error in handleUpdateOwnCredentials:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while updating credentials.",
        });
    }
}
