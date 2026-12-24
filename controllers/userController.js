import User from "../models/User.js";

// Update the logged-in user's profile
export const updateUser = async (req, res) => {
  try {
    const { fname, lname, email } = req.body;

    // Ensure users can only update their own account
    if (req.params.id !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this user",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check if another user already has this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already in use",
      });
    }

    // Update only the logged-in user's profile fields
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        fname: fname.trim(),
        lname: lname.trim(),
        email: normalizedEmail,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    // if no user found with matching user id
    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong",
      error: err.message,
    });
  }
};