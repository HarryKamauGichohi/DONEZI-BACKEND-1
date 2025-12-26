// src/app.js
// This file sets up the main Express application:
// - loads environment variables
// - configures global middleware
// - registers all API routes

const express = require("express"); // Express is the web framework we use to handle HTTP requests
const dotenv = require("dotenv"); // dotenv loads environment variables from a .env file
const path = require("path"); // path helps us work with file and folder paths in a safe way

// Load environment variables from .env file into process.env
dotenv.config();

// Create a new Express application instance
const app = express();

// ===== GLOBAL MIDDLEWARE =====

// This middleware lets Express automatically parse JSON request bodies.
// For example, it lets us read req.body.email from a JSON payload.
app.use(express.json());

// This middleware serves static files (like uploaded images) from the "uploads" folder.
// It allows a browser or API client to access files via URLs like /uploads/filename.jpg.
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// ===== ROUTES REGISTRATION =====

// We will keep route definitions in separate files for clarity.
// Here we simply import and register them.
const authRoutes = require("./routes/authRoutes");
const taskerRoutes = require("./routes/taskerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const taskRoutes = require("./routes/taskRoutes");

// All auth-related endpoints will start with /auth
app.use("/auth", authRoutes);

// Tasker-related endpoints (e.g. /taskers/me)
app.use("/taskers", taskerRoutes);

// Admin-related endpoints (protected)
app.use("/admin", adminRoutes);

// Core marketplace endpoints for tasks and bids
app.use("/tasks", taskRoutes);

// Simple health-check endpoint so we can verify the server is running.
// You can open /health in a browser or API tool to see this.
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Donezi backend is running (Phase 1 + 2)" });
});

// Export the app so server.js can import and start it.
module.exports = app;


