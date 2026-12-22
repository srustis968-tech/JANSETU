const express = require("express");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
const {
  getProfile,
  createProfile,
  updateProfile
} = require("../controllers/profileController");

const router = express.Router();

// All profile routes require a verified Firebase ID token
router.get("/", verifyFirebaseToken, getProfile);
router.post("/", verifyFirebaseToken, createProfile);
router.put("/", verifyFirebaseToken, updateProfile);

module.exports = router;
