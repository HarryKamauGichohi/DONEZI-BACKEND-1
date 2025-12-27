// src/routes/reviewRoutes.js
// Routes for review-related endpoints

import express from "express";
import {
  handleCreateReview,
  handleGetTaskerReviews,
  handleGetTaskReview,
} from "../controllers/reviewController.js";

const router = express.Router();

// POST /reviews - Create a new review
router.post("/", handleCreateReview);

// GET /taskers/:taskerId/reviews - Get all reviews for a tasker
// Note: This route is mounted in taskerRoutes.js

export default router;
