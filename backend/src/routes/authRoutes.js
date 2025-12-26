// src/routes/authRoutes.js
// Authentication-related routes (Tasker + Admin)

import express from "express";
import {
  handleTaskerSignup,
  handleTaskerLogin,
} from "../controllers/taskerAuthController.js";
import { handleAdminLogin } from "../controllers/adminAuthController.js";

// Create router
const router = express.Router();

// POST /auth/tasker/signup
router.post("/tasker/signup", handleTaskerSignup);

// POST /auth/tasker/login
router.post("/tasker/login", handleTaskerLogin);

// POST /auth/admin/login
router.post("/admin/login", handleAdminLogin);

// ✅ DEFAULT EXPORT (required for `import authRoutes from ...`)
export default router;

router.get("/test", (req, res) => {
  res.send("auth routes working");
});
