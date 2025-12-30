// src/controllers/taskerAuthController.js
// Tasker authentication controller (ES Modules)

import {
  signupTasker,
  loginTasker,
  updateTaskerPortfolio,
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
      proficientCategories,
    } = req.body;

    if (
      !fullName ||
      !email ||
      !phoneNumber ||
      !password ||
      !confirmPassword ||
      !proficientCategories ||
      (Array.isArray(proficientCategories) && proficientCategories.length === 0)
    ) {
      return res.status(400).json({
        message:
          "fullName, email, phoneNumber, password, confirmPassword, and at least one proficient category are required.",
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
      proficientCategories,
    });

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
        proficientCategories: tasker.proficientCategories,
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
 * Handle portfolio uploads (PATCH /taskers/me/portfolio)
 */
export async function handleUpdatePortfolio(req, res) {
  try {
    const taskerId = req.user.taskerId;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded." });
    }

    const portfolioUrls = req.files.map((file) => {
      // Extract relative path from absolute path
      const absolutePath = file.path;
      const uploadsIndex = absolutePath.lastIndexOf("uploads");
      if (uploadsIndex === -1) {
        return "uploads/" + file.filename;
      }
      return absolutePath.substring(uploadsIndex).replace(/\\/g, "/");
    });

    const tasker = await updateTaskerPortfolio(taskerId, portfolioUrls);

    return res.status(200).json({
      message: "Portfolio updated successfully.",
      portfolioUrls: tasker.portfolioUrls,
    });
  } catch (error) {
    console.error("Error in handleUpdatePortfolio:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while updating portfolio.",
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
        proficientCategories: tasker.proficientCategories,
        transportMethod: tasker.transportMethod,
        areasCovered: tasker.areasCovered,
        excludedCategories: tasker.excludedCategories,
        isAvailable: tasker.isAvailable,
        status: tasker.status,
        isApproved: tasker.isApproved,
        approvedAt: tasker.approvedAt,
        canBid,
        profilePhotoUrl: tasker.profilePhotoUrl,
        idPhotoUrl: tasker.idPhotoUrl,
        idPhotoBackUrl: tasker.idPhotoBackUrl,
        selfieUrl: tasker.selfieUrl,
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
