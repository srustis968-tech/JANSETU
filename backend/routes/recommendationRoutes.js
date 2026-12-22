const express = require("express");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
const { getRecommendations } = require("../controllers/recommendationController");

const router = express.Router();

router.get("/", verifyFirebaseToken, getRecommendations);

module.exports = router;
