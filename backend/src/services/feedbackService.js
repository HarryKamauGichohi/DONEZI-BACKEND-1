// src/services/feedbackService.js
import prisma from "../utils/prisma.js";

/**
 * Create a new feedback entry.
 * Auto-increments the progressive index.
 */
export async function createFeedback(data) {
    const { content, senderId, senderType } = data;

    // Get the current max index to increment it
    const lastFeedback = await prisma.feedback.findFirst({
        orderBy: { index: 'desc' }
    });

    const nextIndex = lastFeedback ? lastFeedback.index + 1 : 1;

    return await prisma.feedback.create({
        data: {
            content,
            index: nextIndex,
            senderId: senderId ? Number(senderId) : null,
            senderType: senderType || null,
        },
    });
}

/**
 * List all feedbacks for admin review.
 * @param {string} search - Optional search term to filter by content
 */
export async function listAllFeedbacks(search) {
    const where = search ? {
        content: {
            contains: search,
            mode: 'insensitive'
        }
    } : {};

    return await prisma.feedback.findMany({
        where,
        orderBy: { createdAt: 'desc' },
    });
}

/**
 * Delete a feedback by ID.
 * @param {number} feedbackId - ID of the feedback to delete
 */
export async function deleteFeedback(feedbackId) {
    return await prisma.feedback.delete({
        where: { id: feedbackId },
    });
}
