const mongoose = require("mongoose");
const Scheme = require("../models/Scheme");

const CATEGORY_MAP = {
  students: "students",
  women: "women",
  pwd: "personsWithDisabilities",
  personsWithDisabilities: "personsWithDisabilities",
  senior_citizens: "seniorCitizens",
  seniorCitizens: "seniorCitizens"
};

function normalizeCategory(raw) {
  if (!raw || typeof raw !== "string") return "";
  return CATEGORY_MAP[raw.trim()] || raw.trim();
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSchemeLookupQuery(idParam) {
  const trimmed = String(idParam || "").trim();
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    return { $or: [{ _id: trimmed }, { schemeId: trimmed }] };
  }
  return { schemeId: trimmed };
}

/**
 * Factory for public Scheme controller handlers.
 */
function createSchemeController(deps = {}) {
  const SchemeModel = deps.SchemeModel || Scheme;

  /**
   * GET /api/schemes
   * Public endpoint: returns ONLY verified and active schemes.
   */
  async function getVerifiedSchemes(req, res, next) {
    try {
      const filter = {
        verificationStatus: "verified",
        isActive: true
      };
      const andClauses = [];

      if (req.query && req.query.category) {
        const normalized = normalizeCategory(req.query.category);
        if (normalized) {
          andClauses.push({
            $or: [{ category: normalized }, { categories: normalized }]
          });
        }
      }

      if (req.query && typeof req.query.search === "string" && req.query.search.trim()) {
        const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
        andClauses.push({
          $or: [
            { name: regex },
            { shortDescription: regex },
            { description: regex },
            { department: regex },
            { benefits: regex },
            { sourceName: regex }
          ]
        });
      }

      if (andClauses.length > 0) {
        filter.$and = andClauses;
      }

      const schemes = await SchemeModel.find(filter)
        .sort({ applicationDeadline: 1, updatedAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        count: schemes.length,
        schemes
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * GET /api/schemes/:id
   * Public endpoint: returns individual scheme details ONLY if verified and active.
   */
  async function getVerifiedSchemeById(req, res, next) {
    try {
      const lookup = buildSchemeLookupQuery(req.params.id);
      const scheme = await SchemeModel.findOne({
        ...lookup,
        verificationStatus: "verified",
        isActive: true
      }).lean();

      if (!scheme) {
        return res.status(404).json({
          success: false,
          message: "Scheme not found."
        });
      }

      return res.status(200).json({
        success: true,
        scheme
      });
    } catch (error) {
      return next(error);
    }
  }

  return {
    getVerifiedSchemes,
    getVerifiedSchemeById
  };
}

const defaultController = createSchemeController();

module.exports = defaultController;
module.exports.createSchemeController = createSchemeController;
