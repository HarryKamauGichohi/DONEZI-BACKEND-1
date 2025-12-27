// src/controllers/reviewController.js
// Controller for review-related endpoints

import {
  createReview,
  getReviewsForTasker,
  getReviewForTask,
} from "../services/reviewService.js";

/**
 * POST /reviews
 * Create a new review for a completed task.
 */
export async function handleCreateReview(req, res) {
  try {
    const { taskId, taskerId, rating, comment } = req.body;

    if (!taskId || !taskerId || !rating) {
      return res.status(400).json({
        message: "taskId, taskerId, and rating are required.",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    const review = await createReview({
      taskId: Number(taskId),
      taskerId: Number(taskerId),
      rating: Number(rating),
      comment,
    });

    return res.status(201).json({
      message: "Review created successfully.",
      review,
    });
  } catch (error) {
    console.error("Error in handleCreateReview:", error);
    
    // Handle unique constraint violation (review already exists for task)
    if (error.code === "P2002") {
      return res.status(400).json({
        message: "A review already exists for this task.",
      });
    }
    
    return res.status(500).json({
      message: "An unexpected error occurred while creating the review.",
    });
  }
}

/**
 * GET /taskers/:taskerId/reviews
 * Get all reviews for a specific tasker.
 */
export async function handleGetTaskerReviews(req, res) {
  try {
    const { taskerId } = req.params;

    const { reviews, averageRating } = await getReviewsForTasker(taskerId);

    return res.status(200).json({
      message: "Reviews fetched successfully.",
      reviews,
      averageRating,
    });
  } catch (error) {
    console.error("Error in handleGetTaskerReviews:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching reviews.",
    });
  }
}

/**
 * GET /tasks/:taskId/review
 * Get the review for a specific task.
 */
export async function handleGetTaskReview(req, res) {
  try {
    const { taskId } = req.params;

    const review = await getReviewForTask(taskId);

    if (!review) {
      return res.status(404).json({
        message: "No review found for this task.",
      });
    }

    return res.status(200).json({
      message: "Review fetched successfully.",
      review,
    });
  } catch (error) {
    console.error("Error in handleGetTaskReview:", error);
    return res.status(500).json({
      message: "An unexpected error occurred while fetching the review.",
    });
  }
}
