const User = require("../models/User");

/**
 * Formats safe user fields for API responses.
 * @param {object} userDoc
 */
function formatUserResponse(userDoc) {
  return {
    id: userDoc._id,
    firebaseUid: userDoc.firebaseUid,
    name: userDoc.name || "",
    email: userDoc.email,
    role: userDoc.role,
    isActive: userDoc.isActive
  };
}

/**
 * Factory for auth controller handlers (supports dependency injection for unit testing).
 * @param {{ UserModel?: typeof User }} [deps]
 */
function createAuthController(deps = {}) {
  const UserModel = deps.UserModel || User;

  /**
   * POST /api/auth/sync
   * Creates or updates the MongoDB User record for an authenticated Firebase user.
   * Explicitly ignores any role/isActive passed by the client to prevent privilege escalation.
   */
  async function syncUser(req, res, next) {
    try {
      const { uid, email: tokenEmail, name: tokenName } = req.firebaseUser || {};
      if (!uid) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Missing verified Firebase user."
        });
      }

      const safeNameInput =
        req.body && typeof req.body.name === "string" ? req.body.name.trim() : "";

      let existingUser = await UserModel.findOne({ firebaseUid: uid });

      if (existingUser) {
        if (existingUser.isActive === false) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: User account is deactivated."
          });
        }

        // Preserve existing role and isActive; update only safe identity fields
        if (safeNameInput) {
          existingUser.name = safeNameInput;
        } else if (!existingUser.name && tokenName) {
          existingUser.name = tokenName.trim();
        }

        if (tokenEmail) {
          existingUser.email = tokenEmail.toLowerCase().trim();
        }

        await existingUser.save();

        return res.status(200).json({
          success: true,
          message: "User profile synchronized.",
          user: formatUserResponse(existingUser)
        });
      }

      const resolvedEmail = (tokenEmail || "").toLowerCase().trim();
      if (!resolvedEmail) {
        return res.status(400).json({
          success: false,
          message: "Bad Request: Verified Firebase token must include an email address."
        });
      }

      const createdUser = await UserModel.create({
        firebaseUid: uid,
        name: safeNameInput || (tokenName ? tokenName.trim() : ""),
        email: resolvedEmail,
        role: "user", // Always enforce default citizen role on creation
        isActive: true
      });

      return res.status(201).json({
        success: true,
        message: "User account created and synchronized.",
        user: formatUserResponse(createdUser)
      });
    } catch (error) {
      if (error && error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Conflict: A user with this email or Firebase UID already exists."
        });
      }
      return next(error);
    }
  }

  /**
   * GET /api/auth/me
   * Returns the authenticated user's trusted MongoDB record.
   */
  async function getCurrentUser(req, res, next) {
    try {
      const uid = req.firebaseUser && req.firebaseUser.uid;
      const dbUser = await UserModel.findOne({ firebaseUid: uid }).lean();

      if (!dbUser) {
        return res.status(404).json({
          success: false,
          message: "User record not found. Please synchronize your account first."
        });
      }

      if (dbUser.isActive === false) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: User account is deactivated."
        });
      }

      return res.status(200).json({
        success: true,
        user: formatUserResponse(dbUser)
      });
    } catch (error) {
      return next(error);
    }
  }

  return {
    syncUser,
    getCurrentUser
  };
}

const defaultController = createAuthController();

module.exports = defaultController;
module.exports.createAuthController = createAuthController;
