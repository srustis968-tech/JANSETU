const { initializeApp, cert, getApps, getApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

let warnedMissingConfig = false;

/**
 * Trims whitespace and strips accidental trailing JSON commas or matching outer quotes.
 * @param {string | undefined} rawValue
 * @returns {string}
 */
function normalizeEnvValue(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return "";
  let cleaned = rawValue.trim();

  if (cleaned.endsWith(",")) {
    cleaned = cleaned.slice(0, -1).trim();
  }

  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  return cleaned;
}

/**
 * Normalizes escaped newlines in FIREBASE_PRIVATE_KEY from environment variables.
 * @param {string | undefined} rawKey
 * @returns {string}
 */
function normalizePrivateKey(rawKey) {
  const cleaned = normalizeEnvValue(rawKey);
  if (!cleaned) return "";
  return cleaned
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .trim();
}

/**
 * Checks whether all required Firebase Admin environment variables are present.
 * @returns {boolean}
 */
function isFirebaseConfigured() {
  return Boolean(
    normalizeEnvValue(process.env.FIREBASE_PROJECT_ID) &&
      normalizeEnvValue(process.env.FIREBASE_CLIENT_EMAIL) &&
      normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY)
  );
}

/**
 * Initializes the Firebase Admin SDK once using environment variables.
 * Returns the initialized Firebase App or null when credentials are not configured.
 * Never logs or exposes secret keys.
 */
function initFirebaseAdmin() {
  if (getApps().length > 0) {
    return getApp();
  }

  if (!isFirebaseConfigured()) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      console.warn(
        "Firebase Admin SDK not initialized: Firebase environment variables are not configured."
      );
    }
    return null;
  }

  try {
    const app = initializeApp({
      credential: cert({
        projectId: normalizeEnvValue(process.env.FIREBASE_PROJECT_ID),
        clientEmail: normalizeEnvValue(process.env.FIREBASE_CLIENT_EMAIL),
        privateKey: normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY)
      })
    });
    console.log("Firebase Admin SDK initialized successfully.");
    return app;
  } catch (error) {
    const safeCode = error && error.code ? error.code : "invalid-credential";
    console.error(`Firebase Admin SDK initialization failed: ${safeCode}.`);
    return null;
  }
}

/**
 * Returns the Firebase Auth instance if initialized, otherwise null.
 */
function getFirebaseAuth() {
  const app = initFirebaseAdmin();
  return app ? getAuth(app) : null;
}

module.exports = {
  initFirebaseAdmin,
  getFirebaseAuth,
  isFirebaseConfigured
};
