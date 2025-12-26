// src/routes/authRoutes.js
// This file defines all authentication-related HTTP routes (URLs).
// In Phase 1, we only handle Tasker signup and login.
//
// The base path for these routes is /auth (configured in app.js).
// That means:
// - POST /auth/tasker/signup
// - POST /auth/tasker/login

const express = require("express");
const {
  handleTaskerSignup,
  handleTaskerLogin,
} = require("../controllers/taskerAuthController");
const { handleAdminLogin } = require("../controllers/adminAuthController");

// Create a new "router" object for grouping related routes.
const router = express.Router();

// POST /auth/tasker/signup
// Creates a new Tasker account and returns a JWT token plus profile info.
router.post("/tasker/signup", handleTaskerSignup);

// POST /auth/tasker/login
// Logs an existing Tasker in and returns a JWT token plus profile info.
router.post("/tasker/login", handleTaskerLogin);

// POST /auth/admin/login
// Logs an Admin in and returns a JWT token plus admin info.
router.post("/admin/login", handleAdminLogin);

// Export the router so app.js can mount it under the /auth prefix.
module.exports = router;