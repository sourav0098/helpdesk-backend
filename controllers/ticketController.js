import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";

// Create a new ticket
export const createTicket = async (req, res) => {
  try {
    // Get ticket details from the request body
    const { subject, description, priority, category } = req.body;

    // create a new tkt in the db
    const ticket = await Ticket.create({
      subject,
      description,
      priority,
      category,
      customer: req.user._id,
    });

    // Send the created tkt back to the client
    res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
};

// Get Tickets By role
export const getTickets = async (req, res) => {
  try {
    // get pagination values from query parameters
    // check to see that we dont accept negative pages and limit value and max limit allowed is 50
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    // Get optional filters from query parameters to filter tkts based on status and priority
    const { status, priority } = req.query;

    // calculate how many tickets to skip
    const skip = (page - 1) * limit;

    // store the MongoDB query
    let filter = {};

    // customers can see only their own tickets
    if (req.user.role === "customer") {
      filter = { customer: req.user._id };
    }

    // agents can see only tickets assigned to them
    else if (req.user.role === "agent") {
      filter = { assignedTo: req.user._id };
    }
    // admins can see all tickets
    else if (req.user.role === "admin") {
      filter = {};
    }

    // Apply status filter if provided
    if (status) {
      filter.status = status;
    }

    // Apply priority filter if provided
    if (priority) {
      filter.priority = priority;
    }

    // Retrieve tickets matching the filter
    const tickets = await Ticket.find(filter)
      .populate("customer", "fname lname email")
      .populate("assignedTo", "fname lname email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // count total number of tkts matching the role in db
    const totalTickets = await Ticket.countDocuments(filter);

    // Return the tickets
    res.status(200).json({
      count: tickets.length,
      totalTickets,
      currentPage: page,
      totalPages: Math.ceil(totalTickets / limit),
      tickets,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve tickets",
      error: error.message,
    });
  }
};

// Get a single ticket by ID
export const getTicketById = async (req, res) => {
  try {
    const ticketId = req.params.id;

    // find ticket in db
    const ticket = await Ticket.findById(ticketId)
      .populate("customer", "fname lname email")
      .populate("assignedTo", "fname lname email");

    // Check whether the ticket exists
    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Check whether the customer owns this ticket
    if (
      req.user.role === "customer" &&
      ticket.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You do not have permission to view this ticket",
      });
    }

    // Check whether the ticket is assigned to this agent
    if (
      req.user.role === "agent" &&
      (!ticket.assignedTo ||
        ticket.assignedTo._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        message: "You do not have permission to view this ticket",
      });
    }

    // Return the ticket
    res.status(200).json({
      ticket,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    res.status(500).json({
      message: "Failed to retrieve ticket",
      error: error.message,
    });
  }
};

// Update a ticket
export const updateTicket = async (req, res) => {
  try {
    const ticketId = req.params.id;

    // Find the ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Customer can update only their own tickets
    if (req.user.role === "customer") {
      if (ticket.customer.toString() != req.user._id.toString()) {
        return res.status(403).json({
          message: "You cannot update this ticket",
        });
      }

      // Customers can only update subject and description
      if (req.body.status || req.body.priority) {
        return res.status(403).json({
          message: "Customers cannot update status or priority",
        });
      }

      if (Object.keys(req.body).length === 0) {
        return res.status(400).json({
          message: "Please provide at least one field to update",
        });
      }

      ticket.subject = req.body.subject ?? ticket.subject;
      ticket.description = req.body.description ?? ticket.description;
    }

    // Agent can update only assigned tickets
    else if (req.user.role === "agent") {
      if (
        !ticket.assignedTo ||
        ticket.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only update tickets assigned to you",
        });
      }

      // Agents can only update status and priority
      if (req.body.subject || req.body.description) {
        return res.status(403).json({
          message: "Agents cannot update subject or description",
        });
      }

      ticket.status = req.body.status ?? ticket.status;
      ticket.priority = req.body.priority ?? ticket.priority;
    }

    // Admin can update all supported fields
    else if (req.user.role === "admin") {
      ticket.subject = req.body.subject ?? ticket.subject;
      ticket.description = req.body.description ?? ticket.description;
      ticket.status = req.body.status ?? ticket.status;
      ticket.priority = req.body.priority ?? ticket.priority;
    } else {
      return res.status(403).json({
        message: "You do not have permission to update tickets",
      });
    }

    await ticket.save();

    res.status(200).json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    res.status(500).json({
      message: "Failed to update ticket",
      error: error.message,
    });
  }
};

// Delete a ticket
export const deleteTicket = async (req, res) => {
  try {
    // Only admins can delete tickets
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete tickets",
      });
    }

    // Find the ticket
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Delete associated comments
    await Comment.deleteMany({ ticket: ticket._id });

    // Delete the ticket
    await ticket.deleteOne();

    res.status(200).json({
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    res.status(500).json({
      message: "Failed to delete ticket",
      error: error.message,
    });
  }
};

// Assign a ticket to an agent
export const assignTicket = async (req, res) => {
  try {
    const { agentId } = req.body;
    const ticketId = req.params.id;

    // Find the ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Find the user who will be assigned
    const agent = await User.findById(agentId);

    if (!agent || agent.role !== "agent" || !agent.isActive) {
      return res.status(404).json({
        message: "Active agent not found",
      });
    }

    // Assign the agent to the ticket
    ticket.assignedTo = agent._id;

    await ticket.save();

    res.status(200).json({
      message: "Ticket assigned successfully",
      ticket,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid ticket or agent ID",
      });
    }

    res.status(500).json({
      message: "Failed to assign ticket",
      error: error.message,
    });
  }
};
