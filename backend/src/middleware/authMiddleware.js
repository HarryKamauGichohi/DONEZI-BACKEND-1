// src/middleware/authMiddleware.js
// This file contains reusable Express middleware for authentication.
// Middleware functions run before your route handlers and can:
// - check JWT tokens
// - attach the current user to the request
// - block access if the user is not logged in

const { verifyToken } = require("../utils/jwt");

/**
 * Extracts the token from the "Authorization" header.
 * We expect headers in the form: "Authorization: Bearer <token>".
 */
function getTokenFromHeader(req) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return null;
  }

  // Split on space to separate "Bearer" and the actual token string.
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

/**
 * Middleware that ensures a valid Tasker JWT is present.
 * - Verifies the token.
 * - Confirms the payload has role === "TASKER".
 * - Puts the tasker ID onto req.user for later handlers to use.
 */
function authenticateTasker(req, res, next) {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing.",
      });
    }

    // Verify the token and decode the payload.
    const decoded = verifyToken(token);

    // We expect the payload to include a taskerId and the "TASKER" role.
    if (!decoded.taskerId || decoded.role !== "TASKER") {
      return res.status(401).json({
        message: "Invalid token or user role.",
      });
    }

    // Attach the authenticated user info to the request object
    // so that route handlers can access it (e.g. req.user.taskerId).
    req.user = {
      taskerId: decoded.taskerId,
      role: decoded.role,
    };

    // Proceed to the next middleware or route handler.
    next();
  } catch (error) {
    // If token verification fails (expired, tampered, etc.), we respond with 401.
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

/**
 * Middleware that ensures a valid Admin JWT is present.
 * - Verifies the token.
 * - Confirms the payload has role === "ADMIN".
 * - Puts the admin ID onto req.user for later handlers to use.
 */
function authenticateAdmin(req, res, next) {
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

module.exports = {
  authenticateTasker,
  authenticateAdmin,
};


