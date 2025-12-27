// src/middleware/authMiddleware.js
// Authentication & authorization middleware (ES Modules)

import { verifyToken } from "../utils/jwt.js";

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
 */
export function authenticateAdmin(req, res, next) {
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

    req.user = {
      adminId: decoded.adminId,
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
 * Middleware: Authenticate Client
 */
export function authenticateClient(req, res, next) {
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
