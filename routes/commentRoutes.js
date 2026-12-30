import express from "express";
import { addComment, getComments } from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";
import { validateCsrf } from "../middleware/csrfMiddleware.js";

import { commentValidation } from "../validators/commentValidator.js";

import {
  idValidation,
  validateRequest,
} from "../validators/commonValidators.js";

const router = express.Router();

// Get comments for a ticket
router.get("/:id/comments", protect, getComments);

// Add a comment to a ticket
router.post(
  "/:id/comments",
  protect,
  validateCsrf,
  idValidation,
  commentValidation,
  validateRequest,
  addComment,
);

export default router;
