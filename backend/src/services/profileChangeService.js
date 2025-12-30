// src/services/profileChangeService.js
import prisma from "../utils/prisma.js";
import bcrypt from "bcryptjs";

const PASSWORD_SALT_ROUNDS = 10;

/**
 * Create a profile change request
 */
export async function createChangeRequest({ userType, userId, fieldName, newValue }) {
    // Fetch current value if not password
    let currentValue = null;
    if (fieldName !== 'password') {
        if (userType === 'TASKER') {
            const user = await prisma.tasker.findUnique({ where: { id: userId } });
            currentValue = user[fieldName];
        } else if (userType === 'CLIENT') {
            const user = await prisma.client.findUnique({ where: { id: userId } });
            currentValue = user[fieldName];
        }
    }

    // If password, hash it before storing
    let storageValue = newValue;
    if (fieldName === 'password') {
        storageValue = await bcrypt.hash(newValue, PASSWORD_SALT_ROUNDS);
    }

    return prisma.profileChangeRequest.create({
        data: {
            userType,
            userId,
            fieldName,
            currentValue: currentValue ? String(currentValue) : null,
            newValue: String(storageValue),
        },
    });
}

/**
 * List all pending profile change requests
 */
export async function listPendingRequests() {
    const requests = await prisma.profileChangeRequest.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
    });

    // Enrich with user names for display
    const enrichedRequests = await Promise.all(requests.map(async (req) => {
        let userName = "Unknown";
        if (req.userType === 'TASKER') {
            const user = await prisma.tasker.findUnique({ where: { id: req.userId }, select: { fullName: true } });
            userName = user?.fullName || "Deleted Tasker";
        } else if (req.userType === 'CLIENT') {
            const user = await prisma.client.findUnique({ where: { id: req.userId }, select: { username: true } });
            userName = user?.username || "Deleted Client";
        }
        return { ...req, userName };
    }));

    return enrichedRequests;
}

/**
 * List requests for a specific user
 */
export async function listUserRequests(userType, userId) {
    return prisma.profileChangeRequest.findMany({
        where: {
            userType,
            userId: Number(userId),
        },
        orderBy: { createdAt: "desc" },
    });
}

/**
 * Approve a profile change request
 */
export async function approveRequest(requestId, adminId) {
    const request = await prisma.profileChangeRequest.findUnique({
        where: { id: Number(requestId) },
    });

    if (!request || request.status !== "PENDING") {
        throw new Error("Invalid or not pending request");
    }

    // Apply change to user
    const data = {};
    const dbField = request.fieldName === 'password' ? 'passwordHash' : request.fieldName;
    data[dbField] = request.newValue;

    if (request.userType === 'TASKER') {
        await prisma.tasker.update({
            where: { id: request.userId },
            data,
        });
    } else if (request.userType === 'CLIENT') {
        await prisma.client.update({
            where: { id: request.userId },
            data,
        });
    }

    // Update request status
    return prisma.profileChangeRequest.update({
        where: { id: Number(requestId) },
        data: {
            status: "APPROVED",
            reviewedBy: Number(adminId),
            reviewedAt: new Date(),
        },
    });
}

/**
 * Reject a profile change request
 */
export async function rejectRequest(requestId, adminId) {
    return prisma.profileChangeRequest.update({
        where: { id: Number(requestId) },
        data: {
            status: "REJECTED",
            reviewedBy: Number(adminId),
            reviewedAt: new Date(),
        },
    });
}
