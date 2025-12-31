// src/routes/feedbackRoutes.js
import { Router } from "express";
import { submitFeedbackHandler, listFeedbacksHandler, deleteFeedbackHandler } from "../controllers/feedbackController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";

const router = Router();

// POST /feedback - Public submission
router.post("/", submitFeedbackHandler);

// GET /feedback/admin - Admin only listing
// We use a specific sub-route to avoid confusion with the public POST
router.get("/admin", authenticateAdmin, listFeedbacksHandler);

// DELETE /feedback/admin/:id - Admin only deletion
router.delete("/admin/:id", authenticateAdmin, deleteFeedbackHandler);

export default router;
