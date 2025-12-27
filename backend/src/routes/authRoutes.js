// src/routes/authRoutes.js
// Authentication-related routes (Tasker + Admin + Client)

import express from "express";
import {
  handleTaskerSignup,
  handleTaskerLogin,
} from "../controllers/taskerAuthController.js";
import { handleAdminLogin } from "../controllers/adminAuthController.js";
import {
  handleClientSignup,
  handleClientLogin,
} from "../controllers/clientController.js";

// Create router
const router = express.Router();

// POST /auth/tasker/signup
router.post("/tasker/signup", handleTaskerSignup);

// POST /auth/tasker/login
router.post("/tasker/login", handleTaskerLogin);

// POST /auth/admin/login
router.post("/admin/login", handleAdminLogin);

// POST /auth/client/signup
router.post("/client/signup", handleClientSignup);

// POST /auth/client/login
router.post("/client/login", handleClientLogin);

// ✅ DEFAULT EXPORT (required for `import authRoutes from ...`)
export default router;

router.get("/test", (req, res) => {
  res.send("auth routes working");
});
