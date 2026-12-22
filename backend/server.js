const path = require("path");
const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const { connectDB, scheduleReconnect } = require("./config/db");
const { initFirebaseAdmin } = require("./config/firebaseAdmin");
const requireDatabase = require("./middleware/requireDatabase");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const { publicSchemeRouter } = require("./routes/schemeRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");

// Load environment variables from backend/.env if present
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_DIR = path.resolve(__dirname, "..", "frontend");

// Trust Render / reverse-proxy headers so req.protocol reflects HTTPS in production
app.set("trust proxy", 1);

// Parse comma-separated allowed CORS origins from environment variable + Render URL
const rawOrigins = [process.env.CORS_ORIGIN || "http://127.0.0.1:5500", process.env.RENDER_EXTERNAL_URL || ""]
  .filter(Boolean)
  .join(",");
const allowedOrigins = rawOrigins
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Security headers with CSP configured for JANSETU frontend assets, Google Fonts, and Firebase Auth SDK
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://www.gstatic.com", "https://apis.google.com"],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: [
          "'self'",
          "http://localhost:5000",
          "http://127.0.0.1:5000",
          "https://identitytoolkit.googleapis.com",
          "https://securetoken.googleapis.com",
          "https://www.googleapis.com",
          "https://firebaseinstallations.googleapis.com",
          "https://*.firebaseapp.com"
        ],
        frameSrc: ["'self'", "https://*.firebaseapp.com"]
      }
    }
  })
);

// CORS configuration: allow same-origin host (Render single-host) and configured CORS_ORIGIN entries
app.use(
  cors((req, callback) => {
    const requestOrigin = (req.headers.origin || "").replace(/\/+$/, "");
    const host = req.get("host");
    const sameOrigin = host ? `${req.protocol}://${host}` : "";

    if (!requestOrigin || requestOrigin === sameOrigin || allowedOrigins.includes(requestOrigin)) {
      return callback(null, { origin: true, credentials: true });
    }

    const corsError = new Error("CORS policy: Origin not allowed.");
    corsError.statusCode = 403;
    return callback(corsError);
  })
);

// Parse incoming JSON request bodies
app.use(express.json({ limit: "1mb" }));

// Health check endpoint
app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    message: "JANSETU backend server is running.",
    status: "OK",
    database: dbConnected ? "connected" : "disconnected",
    timestamp: new Date().toISOString()
  });
});

// Authentication & user synchronization routes
app.use("/api/auth", requireDatabase, authRoutes);

// Citizen profile CRUD routes
app.use("/api/profile", requireDatabase, profileRoutes);

// Public scheme discovery routes
app.use("/api/schemes", requireDatabase, publicSchemeRouter);

// Personalized rule-based recommendations
app.use("/api/recommendations", requireDatabase, recommendationRoutes);

// Return JSON 404 for unmatched API routes before serving static frontend files
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve frontend static files so Render can host the complete app as a single service
app.use(express.static(FRONTEND_DIR));

/**
 * 404 Not Found handler for unmatched routes
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

function isDatabaseConnectivityError(err) {
  if (!err) return false;
  const name = String(err.name || "");
  const msg = String(err.message || "");
  return (
    name === "MongoServerSelectionError" ||
    name === "MongoNetworkError" ||
    name === "MongoNetworkTimeoutError" ||
    /ssl routines|tlsv1 alert|ssl alert|econnrefused|server selection|topology was destroyed|buffering timed out/i.test(
      msg
    )
  );
}

/**
 * Centralized error handling middleware
 */
app.use((err, req, res, _next) => {
  const dbUnavailable = isDatabaseConnectivityError(err);
  const statusCode = dbUnavailable ? 503 : err.statusCode || err.status || 500;
  const safeMessage = dbUnavailable
    ? "Database service is temporarily unavailable. Please verify MongoDB Atlas Network Access (IP whitelist) and try again."
    : err.message || "Internal server error.";

  if (statusCode >= 500) {
    console.error(`[API ${statusCode}] ${req.method} ${req.originalUrl}: ${err.name || "Error"} - ${err.message}`);
  }

  const response = {
    success: false,
    message: safeMessage
  };

  if (process.env.NODE_ENV !== "production" && !dbUnavailable && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
});

/**
 * Connect to MongoDB Atlas and start the Express HTTP server.
 * Transient MongoDB network errors trigger background retries instead of crashing Express.
 */
async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error("MongoDB connection failed: MONGODB_URI is not defined in environment variables.");
    process.exit(1);
  }

  // Initialize Firebase Admin safely (logs warning if credentials are not yet configured)
  initFirebaseAdmin();

  try {
    await connectDB();
  } catch (error) {
    console.error(`Initial MongoDB connection failed (retrying in background): ${error.message}`);
    scheduleReconnect();
  }

  app.listen(PORT, () => {
    console.log(`JANSETU backend server listening on port ${PORT}`);
  });
}

startServer();
