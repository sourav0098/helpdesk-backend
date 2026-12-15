import Ticket from "../models/Ticket.js";

export const getDashboardStats = async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();

    const openTickets = await Ticket.countDocuments({
      status: "open",
    });

    const inProgressTickets = await Ticket.countDocuments({
      status: "in-progress",
    });

    const resolvedTickets = await Ticket.countDocuments({
      status: "resolved",
    });

    const closedTickets = await Ticket.countDocuments({
      status: "closed",
    });

    // Get ticket count grouped by priority
    const priorityStats = await Ticket.aggregate([
      {
        $group: {
          _id: "$priority", // Group tickets by priority
          count: { $sum: 1 }, // Count tickets in each priority group
        },
      },
    ]);

    // Get ticket count grouped by category
    const categoryStats = await Ticket.aggregate([
      {
        $group: {
          _id: "$category", // Group tickets by category
          count: { $sum: 1 }, // Count tickets in each category group
        },
      },
    ]);

    // Get the 5 most recently created tickets
    const recentTickets = await Ticket.find()
      .populate("customer", "fname lname")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      priorityStats,
      categoryStats,
      recentTickets
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve dashboard statistics",
      error: error.message,
    });
  }
};
