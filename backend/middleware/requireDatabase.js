const mongoose = require("mongoose");
const { scheduleReconnect } = require("../config/db");

/**
 * Prevents database-dependent routes from executing buffered Mongoose queries
 * when MongoDB Atlas is disconnected or reconnecting.
 */
function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  scheduleReconnect();

  return res.status(503).json({
    success: false,
    code: "DATABASE_UNAVAILABLE",
    message:
      "Database service is temporarily unavailable because the MongoDB Atlas connection is currently disconnected. Please verify your active IP in Atlas Network Access and try again."
  });
}

module.exports = requireDatabase;
