// src/controllers/taskController.js
// This controller handles the "marketplace" endpoints:
// - clients posting tasks (no login)
// - taskers viewing the task feed
// - taskers placing bids
// - clients viewing bids and assigning a task

const {
  createTask,
  listTasks,
  createBid,
  listBidsForTask,
  assignTaskToBid,
} = require("../services/taskService");

/**
 * POST /tasks
 * Public endpoint: client posts a new task without an account.
 */
async function handleCreateTask(req, res) {
  try {
    const { category, originLocation, destination, urgency, description } =
      req.body;

    // Basic validation
    if (!category || !originLocation || !urgency || !description) {
      return res.status(400).json({
        message:
          "category, originLocation, urgency, and description are required.",
      });
    }

    const task = await createTask({
      category,
      originLocation,
      destination,
      urgency,
      description,
    });

    return res.status(201).json({
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    console.error("Error in handleCreateTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while creating the task.",
    });
  }
}

/**
 * GET /tasks
 * Public endpoint: returns the task feed.
 * Optional query params: category, originLocation, urgency.
 */
async function handleListTasks(req, res) {
  try {
    const { category, originLocation, urgency } = req.query;

    const tasks = await listTasks({
      category,
      originLocation,
      urgency,
    });

    return res.status(200).json({
      message: "Tasks fetched successfully.",
      tasks,
    });
  } catch (error) {
    console.error("Error in handleListTasks:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching tasks.",
    });
  }
}

/**
 * POST /tasks/:taskId/bids
 * Protected: requires an authenticated Tasker (handled by middleware).
 * Tasker submits a single price for a task.
 */
async function handleCreateBid(req, res) {
  try {
    const taskerId = req.user.taskerId; // from authenticateTasker
    const taskerRole = req.user.role;

    if (taskerRole !== "TASKER") {
      return res.status(403).json({
        message: "Only taskers can place bids.",
      });
    }

    // In Phase 3, only approved taskers are allowed to bid.
    // We trust the backend to enforce this rule (not just the frontend).
    const tasker = await require("../services/taskerAuthService").getTaskerById(
      taskerId
    );

    const isApproved =
      tasker && tasker.status === "APPROVED" && tasker.isApproved === true;

    if (!isApproved) {
      return res.status(403).json({
        message: "Your account is still under review. You cannot bid yet.",
        code: "TASKER_NOT_APPROVED",
      });
    }

    const { taskId } = req.params;
    const { price } = req.body;

    if (price == null) {
      return res.status(400).json({
        message: "price is required.",
      });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        message: "price must be a positive number.",
      });
    }

    const bid = await createBid({
      taskId: parseInt(taskId, 10),
      taskerId,
      price: numericPrice,
    });

    return res.status(201).json({
      message: "Bid placed successfully.",
      bid,
    });
  } catch (error) {
    if (error.code === "TASK_NOT_FOUND" || error.code === "TASK_NOT_OPEN") {
      return res.status(400).json({
        message: error.message,
        code: error.code,
      });
    }

    if (error.code === "BID_ALREADY_EXISTS") {
      return res.status(409).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleCreateBid:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while placing the bid.",
    });
  }
}

/**
 * GET /tasks/:taskId/bids
 * Public endpoint: returns all bids for a task with basic tasker info.
 */
async function handleListBidsForTask(req, res) {
  try {
    const { taskId } = req.params;

    const bids = await listBidsForTask(parseInt(taskId, 10));

    // Shape the response so the client sees:
    // - Tasker name
    // - Photo
    // - Rating (placeholder for future Review logic)
    // - Value summary
    // - Bid price
    const formatted = bids.map((bid) => ({
      id: bid.id,
      price: bid.price,
      createdAt: bid.createdAt,
      tasker: {
        id: bid.tasker.id,
        fullName: bid.tasker.fullName,
        profilePhotoUrl: bid.tasker.profilePhotoUrl,
        valueSummary: bid.tasker.valueSummary,
        rating: null, // placeholder until a review/rating system is implemented
      },
    }));

    return res.status(200).json({
      message: "Bids fetched successfully.",
      bids: formatted,
    });
  } catch (error) {
    console.error("Error in handleListBidsForTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching bids.",
    });
  }
}

/**
 * POST /tasks/:taskId/assign
 * Public endpoint in Phase 2 (no client auth yet).
 * Client selects a bid, and we update the task status from OPEN -> ASSIGNED.
 */
async function handleAssignTask(req, res) {
  try {
    const { taskId } = req.params;
    const { bidId } = req.body;

    if (!bidId) {
      return res.status(400).json({
        message: "bidId is required.",
      });
    }

    const result = await assignTaskToBid({
      taskId: parseInt(taskId, 10),
      bidId: parseInt(bidId, 10),
    });

    return res.status(200).json({
      message: "Task assigned successfully.",
      task: result.task,
      selectedBid: {
        id: result.bid.id,
        price: result.bid.price,
        createdAt: result.bid.createdAt,
        taskerId: result.bid.taskerId,
      },
    });
  } catch (error) {
    if (error.code === "BID_NOT_FOUND" || error.code === "TASK_NOT_OPEN") {
      return res.status(400).json({
        message: error.message,
        code: error.code,
      });
    }

    console.error("Error in handleAssignTask:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while assigning the task.",
    });
  }
}

module.exports = {
  handleCreateTask,
  handleListTasks,
  handleCreateBid,
  handleListBidsForTask,
  handleAssignTask,
};


