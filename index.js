import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import validateOrigin from "./middleware/validateOrigin.js";

import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables from .env
dotenv.config();

// Get port from environment variables
const PORT = process.env.PORT || 3000;

// create express application
const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Add security-related HTTP headers
app.use(helmet());

// Log incoming HTTP requests in the terminal
app.use(morgan("dev"));

// Allow requests from the React frontend and support cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Validate request origins
app.use(validateOrigin);

// Parse cookies from incoming requests
app.use(cookieParser());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/tickets", commentRoutes);

// Handle requests to routes that do not exist
app.use(notFound);

// Handle errors from the application in one place
app.use(errorHandler);

// Start server only after MongoDB connects
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
