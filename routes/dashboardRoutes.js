import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";


const router = express.Router();

// Only admins can access dashboard statistics
router.get("/", protect, authorize("admin"), getDashboardStats);

export default router;