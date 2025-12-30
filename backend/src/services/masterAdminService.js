// src/services/masterAdminService.js
import prisma from "../utils/prisma.js";
import bcrypt from "bcryptjs";

const PASSWORD_SALT_ROUNDS = 10;

/**
 * List all admins except the master admin
 */
export async function listAllAdmins() {
    return prisma.admin.findMany({
        where: {
            isMasterAdmin: false,
        },
        select: {
            id: true,
            email: true,
            status: true,
            suspendedUntil: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });
}

/**
 * Suspend an admin for a specified duration
 * @param {number} adminId 
 * @param {string} suspendedUntil ISO date string
 */
export async function suspendAdmin(adminId, suspendedUntil) {
    return prisma.admin.update({
        where: { id: Number(adminId) },
        data: {
            status: "SUSPENDED",
            suspendedUntil: new Date(suspendedUntil),
        },
    });
}

/**
 * Permanently block an admin
 */
export async function blockAdmin(adminId) {
    return prisma.admin.update({
        where: { id: Number(adminId) },
        data: {
            status: "BLOCKED",
            suspendedUntil: null, // Clear suspension if blocking
        },
    });
}

/**
 * Reactivate an admin account
 */
export async function unblockAdmin(adminId) {
    return prisma.admin.update({
        where: { id: Number(adminId) },
        data: {
            status: "ACTIVE",
            suspendedUntil: null,
        },
    });
}

/**
 * Update master admin's own credentials
 */
export async function updateMasterAdminCredentials(adminId, { email, password }) {
    const data = {};
    if (email) data.email = email;
    if (password) {
        data.passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
    }

    return prisma.admin.update({
        where: { id: Number(adminId) },
        data,
    });
}
