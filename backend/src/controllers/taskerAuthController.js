// src/controllers/taskerAuthController.js
// Controllers translate between HTTP requests/responses and our service layer.
// They:
// - read data from the request (body, params, headers)
// - call service functions
// - send back a clean JSON response for the frontend

const {
  signupTasker,
  loginTasker,
} = require("../services/taskerAuthService");

/**
 * Handle Tasker signup.
 * Expected request body:
 * {
 *   "fullName": "Jane Doe",
 *   "email": "jane@example.com",
 *   "phoneNumber": "+123456789",
 *   "password": "secret123",
 *   "confirmPassword": "secret123",
 *   "valueSummary": "Professional cleaner with 5 years of experience"
 * }
 */
async function handleTaskerSignup(req, res) {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      password,
      confirmPassword,
      valueSummary,
    } = req.body;

    // Basic validation to ensure required fields are present.
    if (!fullName || !email || !phoneNumber || !password || !confirmPassword) {
      return res.status(400).json({
        message:
          "fullName, email, phoneNumber, password, and confirmPassword are required.",
      });
    }

    // Check that the password confirmation matches.
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Password and confirmPassword do not match.",
      });
    }

    // Call the service layer to actually create the tasker.
    const { tasker, token } = await signupTasker({
      fullName,
      email,
      phoneNumber,
      password,
      valueSummary,
    });

    // For the frontend, it's useful to clearly signal if the tasker can bid or not.
    // In Phase 3, a tasker can bid only when BOTH:
    // - status === "APPROVED"
    // - isApproved === true
    const canBid = tasker.status === "APPROVED" && tasker.isApproved === true;

    return res.status(201).json({
      message: "Tasker signup successful.",
      token,
      tasker: {
        id: tasker.id,
        fullName: tasker.fullName,
        email: tasker.email,
        phoneNumber: tasker.phoneNumber,
        valueSummary: tasker.valueSummary,
        status: tasker.status, // e.g. "PENDING" right after signup
        isApproved: tasker.isApproved,
        canBid, // false until an admin approves the account
        createdAt: tasker.createdAt,
      },
    });
  } catch (error) {
    // Handle known errors gracefully with a friendly message and specific code.
    if (error.code === "EMAIL_IN_USE") {
      return res.status(409).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleTaskerSignup:", error);
    return res.status(500).json({
      message: "An unexpected error occurred during signup.",
    });
  }
}

/**
 * Handle Tasker login.
 * Expected request body:
 * {
 *   "email": "jane@example.com",
 *   "password": "secret123"
 * }
 */
async function handleTaskerLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required.",
      });
    }

    // Delegate the core login logic to the service.
    const { tasker, token } = await loginTasker({ email, password });

    const canBid = tasker.status === "APPROVED" && tasker.isApproved === true;

    return res.status(200).json({
      message: "Tasker login successful.",
      token,
      tasker: {
        id: tasker.id,
        fullName: tasker.fullName,
        email: tasker.email,
        phoneNumber: tasker.phoneNumber,
        valueSummary: tasker.valueSummary,
        status: tasker.status,
        isApproved: tasker.isApproved,
        canBid,
        createdAt: tasker.createdAt,
      },
    });
  } catch (error) {
    if (error.code === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleTaskerLogin:", error);
    return res.status(500).json({
      message: "An unexpected error occurred during login.",
    });
  }
}

module.exports = {
  handleTaskerSignup,
  handleTaskerLogin,
};


