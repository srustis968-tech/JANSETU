const mongoose = require("mongoose");

const NOTIFICATION_TYPES = ["announcement", "deadline", "schemeUpdate"];

const notificationSchema = new mongoose.Schema(
  {
    // Optional: null indicates a general announcement visible to all users
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    title: {
      type: String,
      required: [true, "Notification title is required."],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters."]
    },
    message: {
      type: String,
      required: [true, "Notification message is required."],
      trim: true
    },
    type: {
      type: String,
      required: [true, "Notification type is required."],
      enum: {
        values: NOTIFICATION_TYPES,
        message: "Notification type must be 'announcement', 'deadline', or 'schemeUpdate'."
      },
      default: "announcement"
    },
    relatedSchemeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scheme",
      default: null
    },
    scheduledAt: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ userId: 1, isRead: 1, scheduledAt: -1 });
notificationSchema.index({ type: 1, scheduledAt: -1 });

const Notification =
  mongoose.models.Notification || mongoose.model("Notification", notificationSchema);

module.exports = Notification;
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
