const express = require("express");
const {
  getVerifiedSchemes,
  getVerifiedSchemeById
} = require("../controllers/schemeController");

const publicSchemeRouter = express.Router();

// Public scheme discovery endpoints (only verified and active schemes)
publicSchemeRouter.get("/", getVerifiedSchemes);
publicSchemeRouter.get("/:id", getVerifiedSchemeById);

module.exports = {
  publicSchemeRouter
};
