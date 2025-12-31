// src/controllers/feedbackController.js
import { createFeedback, listAllFeedbacks, deleteFeedback } from "../services/feedbackService.js";

/**
 * POST /feedback
 * Public endpoint to submit feedback.
 */
export async function submitFeedbackHandler(req, res) {
    try {
        const { content, senderId, senderType } = req.body;

        if (!content) {
            return res.status(400).json({ message: "Feedback content is required." });
        }

        const feedback = await createFeedback({ content, senderId, senderType });

        return res.status(201).json({
            message: "Feedback submitted successfully.",
            feedback,
        });
    } catch (error) {
        console.error("Error in submitFeedbackHandler:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while submitting feedback.",
        });
    }
}

/**
 * GET /admin/feedbacks
 * Admin-only endpoint to list all feedbacks.
 * Supports search query parameter.
 */
export async function listFeedbacksHandler(req, res) {
    try {
        const { search } = req.query;
        const feedbacks = await listAllFeedbacks(search);

        return res.status(200).json({
            message: "Feedbacks fetched successfully.",
            feedbacks,
        });
    } catch (error) {
        console.error("Error in listFeedbacksHandler:", error);
        return res.status(500).json({
            message: "An unexpected error occurred while fetching feedbacks.",
        });
    }
}

/**
 * DELETE /admin/feedbacks/:id
 * Admin-only endpoint to delete a feedback.
 */
export async function deleteFeedbackHandler(req, res) {
    try {
        const feedbackId = parseInt(req.params.id, 10);

        if (isNaN(feedbackId)) {
            return res.status(400).json({ message: "Invalid feedback ID." });
        }

        await deleteFeedback(feedbackId);

        return res.status(200).json({
            message: "Feedback deleted successfully.",
        });
    } catch (error) {
        console.error("Error in deleteFeedbackHandler:", error);

        // Handle case where feedback doesn't exist
        if (error.code === 'P2025') {
            return res.status(404).json({
                message: "Feedback not found.",
            });
        }

        return res.status(500).json({
            message: "An unexpected error occurred while deleting feedback.",
        });
    }
}
