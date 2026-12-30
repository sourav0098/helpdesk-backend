import express from "express";

import {
  registerUser,
  loginUser,
  getAgents,
  createAgent,
  getUsers,
  updateUserStatus,
  refreshAccessToken,
  logoutUser,
} from "../controllers/authController.js";

import { updateUser } from "../controllers/userController.js";
import { generateCsrfToken } from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";
import { validateCsrf } from "../middleware/csrfMiddleware.js";

import {
  registerValidation,
  loginValidation,
  profileValidation,
} from "../validators/authValidator.js";

import { validateRequest } from "../validators/commonValidators.js";

// Create Express router
const router = express.Router();

// Register a new user
router.post("/register", registerValidation, validateRequest, registerUser);

// Login a user
router.post("/login", loginValidation, validateRequest, loginUser);

// Refresh access token
router.post("/refresh", refreshAccessToken);

// Generate CSRF token for the current session
router.post("/csrf", protect, generateCsrfToken);

// Logout user
router.post("/logout", logoutUser);

// Only admins can view the list of agents
router.get("/agents", protect, authorize("admin"), getAgents);

// Only admins can view all users
router.get("/users", protect, authorize("admin"), getUsers);

// Only admins can create agent accounts
router.post("/agents", protect, validateCsrf, authorize("admin"), createAgent);

// Allow logged-in users to update their own profile
router.patch(
  "/users/:id",
  protect,
  validateCsrf,
  profileValidation,
  validateRequest,
  updateUser,
);

// Only admins can activate or deactivate accounts
router.patch(
  "/users/:id/status",
  protect,
  validateCsrf,
  authorize("admin"),
  updateUserStatus,
);

export default router;
