const { getFirebaseAuth } = require("../config/firebaseAdmin");

/**
 * Extracts Bearer token from the Authorization header.
 * @param {string | undefined} authHeader
 * @returns {string | null}
 */
function extractBearerToken(authHeader) {
  if (!authHeader || typeof authHeader !== "string") {
    return null;
  }
  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return null;
  }
  return parts[1];
}

/**
 * Factory for Firebase ID token verification middleware (allows safe dependency injection in tests).
 * @param {{ getAuth?: () => ({ verifyIdToken: Function } | null) }} [deps]
 */
function createVerifyFirebaseToken(deps = {}) {
  const resolveAuth = deps.getAuth || getFirebaseAuth;

  return async function verifyFirebaseToken(req, res, next) {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Missing or malformed Authorization Bearer token."
      });
    }

    const firebaseAuth = resolveAuth();
    if (!firebaseAuth) {
      return res.status(503).json({
        success: false,
        message: "Authentication service unavailable: Firebase Admin SDK is not configured."
      });
    }

    try {
      const decoded = await firebaseAuth.verifyIdToken(token);

      if (!decoded || !decoded.uid) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Invalid authentication token payload."
        });
      }

      req.firebaseUser = {
        uid: decoded.uid,
        email: decoded.email || "",
        name: decoded.name || "",
        emailVerified: Boolean(decoded.email_verified)
      };

      return next();
    } catch (error) {
      if (error && error.code === "auth/id-token-expired") {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Authentication token has expired."
        });
      }

      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid or unverified authentication token."
      });
    }
  };
}

const verifyFirebaseToken = createVerifyFirebaseToken();

module.exports = verifyFirebaseToken;
module.exports.createVerifyFirebaseToken = createVerifyFirebaseToken;
module.exports.extractBearerToken = extractBearerToken;
