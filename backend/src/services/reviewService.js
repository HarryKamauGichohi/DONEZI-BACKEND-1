// src/services/reviewService.js
// Business logic for reviews

import prisma from "../utils/prisma.js";

/**
 * Create a new review for a completed task.
 */
export async function createReview({ taskId, taskerId, rating, comment }) {
  return prisma.review.create({
    data: {
      taskId,
      taskerId,
      rating,
      comment,
    },
  });
}

/**
 * Get all reviews for a specific tasker.
 */
export async function getReviewsForTasker(taskerId) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  const reviews = await prisma.review.findMany({
    where: { taskerId: id },
    orderBy: { createdAt: "desc" },
    include: {
      task: {
        select: {
          id: true,
          category: true,
          description: true,
        },
      },
    },
  });

  // Calculate average rating
  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

  return { reviews, averageRating };
}

/**
 * Get review for a specific task.
 */
export async function getReviewForTask(taskId) {
  const id = typeof taskId === "string" ? parseInt(taskId, 10) : taskId;

  return prisma.review.findUnique({
    where: { taskId: id },
  });
}
