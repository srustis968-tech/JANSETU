const mongoose = require("mongoose");

/**
 * Strips any embedded MongoDB credentials from error messages before logging.
 * @param {string} message
 * @returns {string}
 */
function sanitizeErrorMessage(message) {
  if (!message) return "Unknown database connection error.";
  return String(message).replace(/mongodb(\+srv)?:\/\/[^\s@]+@/gi, "mongodb$1://***:***@");
}

let listenersAttached = false;
let activeConnectPromise = null;
let reconnectTimer = null;
let reconnectAttempt = 0;

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect() {
  if (reconnectTimer || mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }

  reconnectAttempt += 1;
  const delayMs = Math.min(30000, 5000 * Math.pow(2, Math.min(reconnectAttempt - 1, 3)));
  console.warn(
    `Scheduling MongoDB Atlas reconnection attempt #${reconnectAttempt} in ${Math.round(delayMs / 1000)}s...`
  );

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    try {
      await connectDB();
      reconnectAttempt = 0;
    } catch (err) {
      console.error(`MongoDB Atlas reconnection attempt failed: ${sanitizeErrorMessage(err && err.message)}`);
      scheduleReconnect();
    }
  }, delayMs);

  if (typeof reconnectTimer.unref === "function") {
    reconnectTimer.unref();
  }
}

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("connected", () => {
    reconnectAttempt = 0;
    clearReconnectTimer();
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB Atlas connection disconnected.");
    scheduleReconnect();
  });

  mongoose.connection.on("reconnected", () => {
    reconnectAttempt = 0;
    clearReconnectTimer();
    console.log("MongoDB Atlas connection reconnected.");
  });

  mongoose.connection.on("error", (err) => {
    console.error(`MongoDB runtime error: ${sanitizeErrorMessage(err && err.message)}`);
  });
}

/**
 * Reusable MongoDB Atlas connection helper.
 * Reads MONGODB_URI from environment variables without exposing credentials in logs.
 * Keeps dual-stack DNS resolution and strict TLS certificate verification enabled.
 */
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    const configError = new Error("MONGODB_URI is not defined in environment variables.");
    configError.isConfigError = true;
    throw configError;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (activeConnectPromise) {
    return activeConnectPromise;
  }

  attachConnectionListeners();

  activeConnectPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      heartbeatFrequencyMS: 10000,
      tls: true
    })
    .then((connection) => {
      reconnectAttempt = 0;
      clearReconnectTimer();
      const dbName = connection.connection.name || "default";
      console.log(`MongoDB Atlas connected successfully (database: ${dbName}).`);
      return connection;
    })
    .catch((error) => {
      const safeError = new Error(sanitizeErrorMessage(error.message));
      safeError.name = error.name || "MongoConnectionError";
      throw safeError;
    })
    .finally(() => {
      activeConnectPromise = null;
    });

  return activeConnectPromise;
}

module.exports = { connectDB, scheduleReconnect };
