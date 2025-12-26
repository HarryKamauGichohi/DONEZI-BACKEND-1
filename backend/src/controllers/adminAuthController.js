// src/controllers/adminAuthController.js
// Controllers translate HTTP requests into service calls and return JSON responses.
// This file handles Admin login.

const { loginAdmin } = require("../services/adminAuthService");

/**
 * Handle Admin login.
 * Expected request body:
 * {
 *   "email": "admin@example.com",
 *   "password": "supersecret"
 * }
 */
async function handleAdminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required.",
      });
    }

    const { admin, token } = await loginAdmin({ email, password });

    return res.status(200).json({
      message: "Admin login successful.",
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        createdAt: admin.createdAt,
      },
    });
  } catch (error) {
    if (error.code === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleAdminLogin:", error);
    return res.status(500).json({
      message: "An unexpected error occurred during admin login.",
    });
  }
}

module.exports = {
  handleAdminLogin,
};


