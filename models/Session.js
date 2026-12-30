import mongoose from "mongoose";

// Define the Session schema
const sessionSchema = new mongoose.Schema(
  {
    // User who owns this session
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Hashed refresh token
    refreshTokenHash: {
      type: String,
      required: true,
    },

    // Hashed CSRF token
    csrfTokenHash: {
      type: String,
      required: true,
    },

    // When this session expires
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },

    // null means the session is still active
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Create the Session model
const Session = mongoose.model("Session", sessionSchema);

export default Session;
