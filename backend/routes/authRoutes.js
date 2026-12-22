const express = require("express");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
const {
  syncUser,
  getCurrentUser
} = require("../controllers/authController");

const router = express.Router();

// Synchronize Firebase authenticated user with MongoDB User record
router.post("/sync", verifyFirebaseToken, syncUser);

// Retrieve current authenticated user's MongoDB record (including trusted role)
router.get("/me", verifyFirebaseToken, getCurrentUser);

module.exports = router;
