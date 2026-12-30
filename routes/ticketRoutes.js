import express from "express";

import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket,
} from "../controllers/ticketController.js";

import {
  createTicketValidation,
  updateTicketValidation,
  assignTicketValidation,
  getTicketsValidation,
} from "../validators/ticketValidator.js";

import {
  idValidation,
  validateRequest,
} from "../validators/commonValidators.js";

import { getDashboardStats } from "../controllers/dashboardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";
import { validateCsrf } from "../middleware/csrfMiddleware.js";

// Create Express router
const router = express.Router();

// Get all tickets
router.get("/", protect, getTicketsValidation, validateRequest, getTickets);

// Get dashboard statistics (Admin only)
router.get("/analytics", protect, authorize("admin"), getDashboardStats);

// Get a single ticket
router.get("/:id", protect, idValidation, validateRequest, getTicketById);

// Only authenticated customers and admin can create tickets
router.post(
  "/",
  protect,
  validateCsrf,
  authorize("customer","admin"),
  createTicketValidation,
  validateRequest,
  validateRequest,
  createTicket,
);

// Update ticket details
router.put(
  "/:id",
  protect,
  validateCsrf,
  idValidation,
  updateTicketValidation,
  validateRequest,
  updateTicket,
);

// Assign ticket (Admin only)
router.patch(
  "/:id/assign",
  protect,
  validateCsrf,
  authorize("admin"),
  idValidation,
  assignTicketValidation,
  validateRequest,
  assignTicket,
);

// Delete ticket (Admin only)
router.delete(
  "/:id",
  protect,
  validateCsrf,
  authorize("admin"),
  idValidation,
  validateRequest,
  deleteTicket,
);

export default router;
