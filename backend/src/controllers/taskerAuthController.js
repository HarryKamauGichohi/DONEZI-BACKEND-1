// src/controllers/taskerAuthController.js
// Tasker authentication controller (ES Modules)

import {
  signupTasker,
  loginTasker,
} from "../services/taskerAuthService.js";

/**
 * Handle Tasker signup.
 */
export async function handleTaskerSignup(req, res) {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      password,
      confirmPassword,
      valueSummary,
    } = req.body;

    if (!fullName || !email || !phoneNumber || !password || !confirmPassword) {
      return res.status(400).json({
        message:
          "fullName, email, phoneNumber, password, and confirmPassword are required.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Password and confirmPassword do not match.",
      });
    }

    const { tasker, token } = await signupTasker({
      fullName,
      email,
      phoneNumber,
      password,
      valueSummary,
    });

    const canBid =
      tasker.status === "APPROVED" && tasker.isApproved === true;

    return res.status(201).json({
      message: "Tasker signup successful.",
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
 */
export async function handleTaskerLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required.",
      });
    }

    const { tasker, token } = await loginTasker({ email, password });

    const canBid =
      tasker.status === "APPROVED" && tasker.isApproved === true;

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
