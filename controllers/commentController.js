import Comment from "../models/Comment.js";
import Ticket from "../models/Ticket.js";

// Add comment on a tkt
export const addComment = async (req, res) => {
  try {
    const { message } = req.body;

    // Find the ticket
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Check customer permissions
    if (
      req.user.role === "customer" &&
      ticket.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot comment on this ticket",
      });
    }

    // Check agent permissions
    if (
      req.user.role === "agent" &&
      ticket.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot comment on this ticket",
      });
    }

    // Only customers, agents and admins can comment
    if (!["customer", "agent", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to comment",
      });
    }

    // Create the comment
    const comment = await Comment.create({
      ticket: ticket._id,
      author: req.user._id,
      message,
    });

    // Populate author details before sending the response
    await comment.populate("author", "fname lname role");

    res.status(201).json({
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    res.status(500).json({
      message: "Failed to add comment",
      error: error.message,
    });
  }
};

// Get all comments for a ticket
export const getComments = async (req, res) => {
  try {
    // Find the ticket
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Check customer access
    if (
      req.user.role === "customer" &&
      ticket.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot view these comments",
      });
    }

    // Check agent access
    if (
      req.user.role === "agent" &&
      ticket.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot view these comments",
      });
    }

    // Allow only customers, agents and admins
    if (!["customer", "agent", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to view comments",
      });
    }

    // Retrieve comments with author details
    const comments = await Comment.find({ ticket: ticket._id })
      .populate("author", "fname lname role")
      .sort({ createdAt: 1 });

    res.status(200).json({
      count: comments.length,
      comments,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    res.status(500).json({
      message: "Failed to retrieve comments",
      error: error.message,
    });
  }
};
