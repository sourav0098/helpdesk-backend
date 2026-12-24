import bcrypt from "bcryptjs";
import User from "../models/User.js";
import {
  loginService,
  refreshTokenService,
  logoutService,
  revokeUserSessions
} from "../services/authService.js";

// Register a user
export const registerUser = async (req, res) => {
  try {
    const { fname, lname, email, password } = req.body;

    // check if a user is already registered with same email
    const exisitingUser = await User.findOne({ email });

    if (exisitingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // if no existing user is registered with same email then hash the password before storing in db
    const hashedPassword = await bcrypt.hash(password, 12);

    // create a new user in db
    const user = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
    });

    // send the newly created user back to client
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login an existing user
export const loginUser = async (req, res) => {
  try {
    // Get login credentials
    const { email, password } = req.body;

    // Call the login service
    const result = await loginService(email, password);

    // Send the service result to the client
    const { status, ...response } = result;

    return res.status(status).json(response);
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// Generate a new access token using the refresh token
export const refreshAccessToken = async (req, res) => {
  try {
    // Get refresh token from request body
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token is required",
      });
    }

    // Call refresh token service
    const result = await refreshTokenService(refreshToken);

    // Send service result to client
    const { status, ...response } = result;

    return res.status(status).json(response);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to refresh token",
    });
  }
};

// Logout user
export const logoutUser = async (req, res) => {
  try {
    // Get refresh token from request body
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token is required",
      });
    }

    // Call logout service
    const result = await logoutService(refreshToken);

    // Send service result to client
    const { status, ...response } = result;

    return res.status(status).json(response);
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
    });
  }
};

// Get all agents
export const getAgents = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent" }).select(
      "fname lname email isActive",
    );

    res.status(200).json({
      count: agents.length,
      agents,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve agents",
      error: error.message,
    });
  }
};

// create a new agent acc
export const createAgent = async (req, res) => {
  try {
    // get agent details from body
    const { fname, lname, email, password } = req.body;

    // Check whether all required fields are provided
    if (!fname || !lname || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Check whether email is already registered
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Hash the password before storing it
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the agent account
    const agent = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      role: "agent",
    });

    // Return agent details without exposing the password
    res.status(201).json({
      message: "Agent created successfully",
      agent: {
        id: agent._id,
        fname: agent.fname,
        lname: agent.lname,
        email: agent.email,
        role: agent.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create agent",
      error: error.message,
    });
  }
};

// Get all users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("fname lname email role isActive createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve users",
      error: error.message,
    });
  }
};

// Update user active status
export const updateUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;
    const { isActive } = req.body;

    // Validate isActive
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    // Find the user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Update account status
    user.isActive = isActive;

    // Save the document in MongoDB
    await user.save();

    // Revoke all active sessions if the account is deactivated
    if (!isActive) {
      await revokeUserSessions(userId);
    }

    res.status(200).json({
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
      user: {
        id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    res.status(500).json({
      message: "Failed to update account status",
      error: error.message,
    });
  }
};
