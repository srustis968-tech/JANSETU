/**
 * JANSETU Frontend API & Firebase Web Client SDK Configuration
 * ------------------------------------------------------------
 * Fill in your Firebase Web App credentials from:
 * Firebase Console -> Project Settings -> Your Apps -> Web App (firebaseConfig)
 */
(function () {
  const STORAGE_TOKEN_KEY = "jansetu_firebase_id_token";
  const isLocalHost =
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost" ||
    window.location.protocol === "file:";

  window.JANSETU_API_BASE_URL =
    window.JANSETU_API_BASE_URL ||
    (isLocalHost ? "http://localhost:5000" : window.location.origin);

  // Replace empty strings with your Firebase Web App config from Firebase Console
  window.JANSETU_FIREBASE_CONFIG = window.JANSETU_FIREBASE_CONFIG || {
    apiKey: "AIzaSyBtP1xdqLLpGJzbCZx5ic_4ey6sQdLwvI4",
    authDomain: "jansetu-d34fa.firebaseapp.com",
    projectId: "jansetu-d34fa",
    storageBucket: "jansetu-d34fa.firebasestorage.app",
    messagingSenderId: "209737884796",
    appId: "1:209737884796:web:db3764db77840a308215f9",
    measurementId: "G-RT6DHBMHSQ"
  };

  let authInitAttempted = false;
  let authReadyPromise = null;

  function isConfigured() {
    const cfg = window.JANSETU_FIREBASE_CONFIG || {};
    return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId);
  }

  function ensureInitialized() {
    if (typeof window.firebase === "undefined" || typeof window.firebase.auth !== "function") {
      return null;
    }

    if (!isConfigured()) {
      return null;
    }

    if (!authInitAttempted) {
      authInitAttempted = true;
      if (!window.firebase.apps || window.firebase.apps.length === 0) {
        window.firebase.initializeApp(window.JANSETU_FIREBASE_CONFIG);
      }
    }

    return window.firebase.auth();
  }

  function waitForCurrentUser() {
    const auth = ensureInitialized();
    if (!auth) return Promise.resolve(null);
    if (auth.currentUser) return Promise.resolve(auth.currentUser);

    if (!authReadyPromise) {
      authReadyPromise = new Promise((resolve) => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
          unsubscribe();
          authReadyPromise = null;
          resolve(user || null);
        });
      });
    }
    return authReadyPromise;
  }

  async function getIdToken(forceRefresh) {
    const user = await waitForCurrentUser();
    if (user) {
      const token = await user.getIdToken(Boolean(forceRefresh));
      if (token) {
        sessionStorage.setItem(STORAGE_TOKEN_KEY, token);
      }
      return token;
    }

    return sessionStorage.getItem(STORAGE_TOKEN_KEY) || "";
  }

  async function syncWithBackend(idToken) {
    const res = await fetch(`${window.JANSETU_API_BASE_URL}/api/auth/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify({})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || "Failed to synchronize user with backend.");
      err.status = res.status;
      throw err;
    }
    return data.user;
  }

  async function registerWithEmail(email, password) {
    const auth = ensureInitialized();
    if (!auth) {
      const err = new Error("Firebase Web App configuration is missing in frontend/js/firebase-config.js.");
      err.code = "jansetu/firebase-not-configured";
      throw err;
    }

    const cred = await auth.createUserWithEmailAndPassword(email, password);
    const idToken = await cred.user.getIdToken();
    sessionStorage.setItem(STORAGE_TOKEN_KEY, idToken);
    const syncedUser = await syncWithBackend(idToken);
    return { user: cred.user, idToken, syncedUser, dbUser: syncedUser };
  }

  async function loginWithEmail(email, password) {
    const auth = ensureInitialized();
    if (!auth) {
      const err = new Error("Firebase Web App configuration is missing in frontend/js/firebase-config.js.");
      err.code = "jansetu/firebase-not-configured";
      throw err;
    }

    const cred = await auth.signInWithEmailAndPassword(email, password);
    const idToken = await cred.user.getIdToken();
    sessionStorage.setItem(STORAGE_TOKEN_KEY, idToken);
    const syncedUser = await syncWithBackend(idToken);
    return { user: cred.user, idToken, syncedUser, dbUser: syncedUser };
  }

  async function signOut() {
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);
    const auth = ensureInitialized();
    if (auth) {
      await auth.signOut().catch(() => { });
    }
  }

  function getCurrentUser() {
    const auth = ensureInitialized();
    return auth ? auth.currentUser || null : null;
  }

  function onAuthStateChanged(callback) {
    if (typeof callback !== "function") return function () {};
    const auth = ensureInitialized();
    if (!auth) {
      callback(null);
      return function () {};
    }
    return auth.onAuthStateChanged(callback);
  }

  window.JANSETU_AUTH = {
    isConfigured,
    getIdToken,
    getCurrentUser,
    onAuthStateChanged,
    registerWithEmail,
    loginWithEmail,
    signOut
  };
})();
