// src/middleware/authMiddleware.js
// Authentication & authorization middleware (ES Modules)

import { verifyToken } from "../utils/jwt.js";
import prisma from "../utils/prisma.js";

/**
 * Extracts the token from the "Authorization" header.
 * Expected format: "Authorization: Bearer <token>"
 */
function getTokenFromHeader(req) {
  const authHeader = req.headers.authorization;

  if (!authHeader) return null;

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) return null;

  return token;
}

/**
 * Middleware: Authenticate Tasker
 */
export function authenticateTasker(req, res, next) {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing.",
      });
    }

    const decoded = verifyToken(token);

    if (!decoded.taskerId || decoded.role !== "TASKER") {
      return res.status(401).json({
        message: "Invalid token or user role.",
      });
    }

    req.user = {
      taskerId: decoded.taskerId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

/**
 * Middleware: Authenticate Admin
 * Checks token and verifies admin exists and is ACTIVE.
 */
export async function authenticateAdmin(req, res, next) {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing.",
      });
    }

    const decoded = verifyToken(token);

    if (!decoded.adminId || decoded.role !== "ADMIN") {
      return res.status(401).json({
        message: "Invalid token or user role.",
      });
    }

    // NEW: Check if admin is active in DB
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId }
    });

    if (!admin) {
      return res.status(401).json({ message: "Admin account not found." });
    }

    if (admin.status === "BLOCKED") {
      return res.status(403).json({ message: "Your admin account has been permanently blocked." });
    }

    if (admin.status === "SUSPENDED") {
      // Check if suspension has expired
      if (admin.suspendedUntil && new Date() < new Date(admin.suspendedUntil)) {
        return res.status(403).json({
          message: "Your admin account is temporarily suspended.",
          suspendedUntil: admin.suspendedUntil
        });
      } else {
        // Suspension expired, reactivate automatically
        await prisma.admin.update({
          where: { id: admin.id },
          data: { status: "ACTIVE", suspendedUntil: null }
        });
      }
    }

    req.user = {
      adminId: admin.id,
      role: "ADMIN",
      isMasterAdmin: admin.isMasterAdmin
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

/**
 * Middleware: Require Master Admin
 * Must be called AFTER authenticateAdmin.
 */
export function requireMasterAdmin(req, res, next) {
  if (!req.user || !req.user.isMasterAdmin) {
    return res.status(403).json({
      message: "This action requires Master Admin privileges.",
    });
  }
  next();
}

/**
 * Middleware: Authenticate Client
 */
export function authenticateClient(req, res, next) {
  // ... existing client auth code ...
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing.",
      });
    }

    const decoded = verifyToken(token);

    if (!decoded.clientId || decoded.role !== "CLIENT") {
      return res.status(401).json({
        message: "Invalid token or user role.",
      });
    }

    req.user = {
      clientId: decoded.clientId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}
