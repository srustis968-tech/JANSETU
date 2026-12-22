const User = require("../models/User");
const Profile = require("../models/Profile");
const Scheme = require("../models/Scheme");
const { evaluateSchemesForProfile } = require("../services/eligibilityEngine");

function createRecommendationController(deps = {}) {
  const UserModel = deps.UserModel || User;
  const ProfileModel = deps.ProfileModel || Profile;
  const SchemeModel = deps.SchemeModel || Scheme;

  /**
   * GET /api/recommendations
   * Reads the logged-in user's MongoDB Profile and evaluates verified active schemes.
   * Excludes any scheme where a mandatory eligibility condition fails.
   * Returns only Potential Match and Needs Verification results.
   */
  async function getRecommendations(req, res, next) {
    try {
      const uid = req.firebaseUser && req.firebaseUser.uid;
      if (!uid) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Missing verified Firebase user."
        });
      }

      const dbUser = await UserModel.findOne({ firebaseUid: uid })
        .select("_id isActive")
        .lean();

      if (!dbUser || dbUser.isActive === false) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: User account not registered or inactive."
        });
      }

      const profile = await ProfileModel.findOne({ userId: dbUser._id }).lean();
      if (!profile) {
        return res.status(200).json({
          success: true,
          hasProfile: false,
          count: 0,
          recommendations: []
        });
      }

      const verifiedSchemes = await SchemeModel.find({
        verificationStatus: "verified",
        isActive: true
      })
        .sort({ applicationDeadline: 1, updatedAt: -1 })
        .lean();

      const recommendations = evaluateSchemesForProfile(profile, verifiedSchemes).filter(
        (item) =>
          item &&
          item.eligibilityResult &&
          (item.eligibilityResult.status === "Potential Match" ||
            item.eligibilityResult.status === "Needs Verification")
      );

      return res.status(200).json({
        success: true,
        hasProfile: true,
        count: recommendations.length,
        recommendations
      });
    } catch (error) {
      return next(error);
    }
  }

  return { getRecommendations };
}

const defaultController = createRecommendationController();

module.exports = defaultController;
module.exports.createRecommendationController = createRecommendationController;
