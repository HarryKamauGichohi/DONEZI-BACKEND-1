import { Router } from "express";
import { postMessageHandler, getConversationHandler } from "../controllers/chatController.js";
import { verifyToken } from "../utils/jwt.js";

const router = Router();

// Middleware to authenticate any user type (admin, client, or tasker)
function authenticateAny(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = verifyToken(token);
    console.log("[Auth] Token decoded:", decoded);

    // Determine user type and set req.user with sender information
    if (decoded.adminId) {
      req.user = {
        id: decoded.adminId,
        type: "ADMIN"
      };
      console.log("[Auth] Authenticated as ADMIN:", decoded.adminId);
    } else if (decoded.clientId) {
      req.user = {
        id: decoded.clientId,
        type: "CLIENT"
      };
      console.log("[Auth] Authenticated as CLIENT:", decoded.clientId);
    } else if (decoded.taskerId) {
      req.user = {
        id: decoded.taskerId,
        type: "TASKER"
      };
      console.log("[Auth] Authenticated as TASKER:", decoded.taskerId);
    } else {
      return res.status(401).json({ error: "Invalid token: no user ID found" });
    }

    next();
  } catch (error) {
    console.error("[Auth] Token verification failed:", error.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// POST /chat - Any authenticated user can post a message
router.post("/", authenticateAny, postMessageHandler);

// GET /chat - Any authenticated user can fetch conversation
router.get("/", authenticateAny, getConversationHandler);

export default router;
