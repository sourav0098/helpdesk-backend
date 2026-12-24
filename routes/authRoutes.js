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
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";
import {
  registerValidation,
  loginValidation,
  profileValidation,
  refreshTokenValidation,
} from "../validators/authValidator.js";

import { validateRequest } from "../validators/commonValidators.js";

// create express route
const router = express.Router();

// register a new user
router.post("/register", registerValidation, validateRequest, registerUser);

// login a user
router.post("/login", loginValidation, validateRequest, loginUser);

// Refresh access token
router.post(
  "/refresh",
  refreshTokenValidation,
  validateRequest,
  refreshAccessToken,
);

// Logout user
router.post("/logout", refreshTokenValidation, validateRequest, logoutUser);

// Only admins can view the list of agents
router.get("/agents", protect, authorize("admin"), getAgents);

// Only admins can create agent accounts
router.post("/agents", protect, authorize("admin"), createAgent);

// Only admins can view all users
router.get("/users", protect, authorize("admin"), getUsers);

// Allow logged-in users to update their own profile
router.patch(
  "/users/:id",
  protect,
  profileValidation,
  validateRequest,
  updateUser,
);

// Only admins can activate or deactivate accounts
router.patch(
  "/users/:id/status",
  protect,
  authorize("admin"),
  updateUserStatus,
);

export default router;
