const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: [true, "Firebase UID is required."],
      unique: true,
      trim: true
    },
    name: {
      type: String,
      trim: true,
      maxlength: [120, "Name cannot exceed 120 characters."]
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please provide a valid email address."]
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "Role must be either 'user' or 'admin'."
      },
      default: "user"
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ role: 1, isActive: 1 });

// Prevent OverwriteModelError during hot reloads or repeated imports
const User = mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;
