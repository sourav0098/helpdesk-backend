import { body, query, validationResult } from "express-validator";

// Validate ticket creation
export const createTicketValidation = [
  // Subject is required
  body("subject")
    .trim()
    .notEmpty()
    .withMessage("Ticket subject is required")
    .isLength({ max: 150 })
    .withMessage("Subject cannot exceed 150 characters"),

  // Description is required
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Ticket description is required")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),

  // Validate priority
  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "urgent"])
    .withMessage("Invalid ticket priority"),

  // Validate category
  body("category")
    .notEmpty()
    .withMessage("Ticket category is required")
    .isIn(["technical", "billing", "account", "other"])
    .withMessage("Invalid ticket category"),
];

// Validate ticket update
export const updateTicketValidation = [
  // Validate subject if provided
  body("subject")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Subject cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Subject cannot exceed 150 characters"),

  // Validate description if provided
  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),

  // Validate status if provided
  body("status")
    .optional()
    .isIn(["open", "in-progress", "resolved", "closed"])
    .withMessage("Invalid ticket status"),

  // Validate priority if provided
  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "urgent"])
    .withMessage("Invalid ticket priority"),
];

// Validate ticket assignment
export const assignTicketValidation = [
  // Validate agent ID
  body("agentId")
    .notEmpty()
    .withMessage("Agent ID is required")
    .isMongoId()
    .withMessage("Invalid agent ID"),
];

// Validate ticket listing query parameters
export const getTicketsValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("status")
    .optional()
    .isIn(["open", "in-progress", "resolved", "closed"])
    .withMessage("Invalid ticket status"),

  query("priority")
    .optional()
    .isIn(["low", "medium", "high", "urgent"])
    .withMessage("Invalid ticket priority"),
];