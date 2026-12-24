import mongoose from "mongoose";

// connect to mongodb
export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    // terminate the application
    process.exit(1);
  }
};