// src/controllers/clientController.js
// Client-related endpoints

import {
  signupClient,
  loginClient,
  getClientById,
  getClientTasks,
  deleteClientAccount,
} from "../services/clientAuthService.js";

/**
 * POST /auth/client/signup
 */
export async function handleClientSignup(req, res) {
  try {
    const { username, phoneNumber, password, confirmPassword } = req.body;

    // Validate required fields
    if (!username || !phoneNumber || !password) {
      return res.status(400).json({
        message: "Username, phone number, and password are required.",
      });
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match.",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const { client } = await signupClient({
      username: username.trim(),
      phoneNumber: phoneNumber.trim(),
      password,
    });

    return res.status(201).json({
      message: "Client account created successfully.",
      client: {
        id: client.id,
        username: client.username,
        phoneNumber: client.phoneNumber,
        createdAt: client.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in handleClientSignup:", error);

    if (error.code === "USERNAME_IN_USE") {
      return res.status(409).json({
        message: error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      message: "An unexpected error occurred during signup.",
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined,
    });
  }
}

/**
 * POST /auth/client/login
 */
export async function handleClientLogin(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required.",
      });
    }

    const { client, token } = await loginClient({
      username: username.trim(),
      password,
    });

    return res.status(200).json({
      message: "Login successful.",
      token,
      client: {
        id: client.id,
        username: client.username,
        phoneNumber: client.phoneNumber,
        createdAt: client.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in handleClientLogin:", error);

    if (error.code === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        message: error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      message: "An unexpected error occurred during login.",
    });
  }
}

/**
 * GET /clients/me
 */
export async function getCurrentClient(req, res) {
  try {
    const clientId = req.user.clientId;

    const client = await getClientById(clientId);

    if (!client) {
      return res.status(404).json({
        message: "Client not found.",
      });
    }

    return res.status(200).json({
      message: "Current client fetched successfully.",
      client: {
        id: client.id,
        username: client.username,
        phoneNumber: client.phoneNumber,
        createdAt: client.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in getCurrentClient:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching client profile.",
    });
  }
}

/**
 * GET /clients/me/tasks
 */
export async function getMyTasks(req, res) {
  try {
    const clientId = req.user.clientId;

    const tasks = await getClientTasks(clientId);

    // Format tasks for response
    const formattedTasks = tasks.map((task) => ({
      id: task.id,
      category: task.category,
      originLocation: task.originLocation,
      destination: task.destination,
      urgency: task.urgency,
      description: task.description,
      status: task.status,
      createdAt: task.createdAt,
      bidsCount: task.bids.length,
      bids: task.bids.map((bid) => ({
        id: bid.id,
        price: bid.price,
        createdAt: bid.createdAt,
        tasker: {
          id: bid.tasker.id,
          fullName: bid.tasker.fullName,
          profilePhotoUrl: bid.tasker.profilePhotoUrl,
          valueSummary: bid.tasker.valueSummary,
          reviewsCount: bid.tasker.reviews.length,
          averageRating:
            bid.tasker.reviews.length > 0
              ? bid.tasker.reviews.reduce((sum, r) => sum + r.rating, 0) /
              bid.tasker.reviews.length
              : null,
        },
      })),
      assignedTasker: task.assignedTasker
        ? {
          id: task.assignedTasker.id,
          fullName: task.assignedTasker.fullName,
          phoneNumber: task.assignedTasker.phoneNumber,
          profilePhotoUrl: task.assignedTasker.profilePhotoUrl,
          valueSummary: task.assignedTasker.valueSummary,
        }
        : null,
      review: task.review,
    }));

    return res.status(200).json({
      message: "Tasks fetched successfully.",
      tasks: formattedTasks,
    });
  } catch (error) {
    console.error("Error in getMyTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching tasks.",
    });
  }
}

/**
 * DELETE /clients/me
 */
export async function handleDeleteClientAccount(req, res) {
  try {
    const clientId = req.user.clientId;

    await deleteClientAccount(clientId);

    return res.status(200).json({
      message: "Account and all associated tasks/data deleted successfully.",
    });
  } catch (error) {
    console.error("Error in handleDeleteClientAccount:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while deleting the account.",
    });
  }
}
