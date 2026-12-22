/**
 * JANSETU - Authentication UI & Firebase Client Integration
 * Supports login.html and register.html.
 */

(function () {
  "use strict";

  const authForm = document.querySelector("[data-auth-form]");
  if (!authForm) return;

  const formType = authForm.getAttribute("data-auth-form"); // "login" | "register"
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirmPassword");
  const statusAlert = document.getElementById("formStatusAlert");
  const submitBtn = authForm.querySelector('button[type="submit"]');
  const defaultSubmitText = submitBtn ? submitBtn.textContent.trim() : "";

  const currentAlertState = {
    type: "",
    key: "",
    rawMessage: ""
  };

  function getLang() {
    const stored = localStorage.getItem("jansetu_lang");
    return stored === "kn" ? "kn" : "en";
  }

  function t(key, fallback) {
    const lang = getLang();
    if (
      typeof TRANSLATIONS !== "undefined" &&
      TRANSLATIONS[lang] &&
      Object.prototype.hasOwnProperty.call(TRANSLATIONS[lang], key)
    ) {
      return TRANSLATIONS[lang][key];
    }
    return fallback || key;
  }

  function setFieldError(inputEl, messageKey) {
    if (!inputEl) return;
    const errorEl = document.getElementById(inputEl.id + "Error");
    if (messageKey) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = t(messageKey, messageKey);
        errorEl.setAttribute("data-i18n-error-key", messageKey);
      }
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.removeAttribute("data-i18n-error-key");
      }
    }
  }

  function renderStatusAlert() {
    if (!statusAlert) return;
    if (!currentAlertState.key && !currentAlertState.rawMessage) {
      statusAlert.hidden = true;
      statusAlert.textContent = "";
      statusAlert.className = "form-alert";
      return;
    }

    statusAlert.hidden = false;
    statusAlert.className =
      "form-alert " + (currentAlertState.type === "success" ? "is-success" : "is-error");
    statusAlert.textContent = currentAlertState.rawMessage
      ? currentAlertState.rawMessage
      : t(currentAlertState.key, currentAlertState.key);
  }

  function setStatusAlert(type, keyOrMessage, isRaw) {
    currentAlertState.type = type || "";
    if (isRaw) {
      currentAlertState.key = "";
      currentAlertState.rawMessage = keyOrMessage || "";
    } else {
      currentAlertState.key = keyOrMessage || "";
      currentAlertState.rawMessage = "";
    }
    renderStatusAlert();
  }

  function setSubmitting(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = Boolean(isLoading);
    if (isLoading) {
      const key = formType === "register" ? "authCreatingAccount" : "authSigningIn";
      submitBtn.textContent = t(key, formType === "register" ? "Creating account..." : "Signing in...");
    } else {
      submitBtn.textContent = t(submitBtn.getAttribute("data-i18n") || "", defaultSubmitText);
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateForm() {
    let valid = true;
    const email = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value : "";

    setFieldError(emailInput, "");
    setFieldError(passwordInput, "");
    if (confirmPasswordInput) setFieldError(confirmPasswordInput, "");

    if (!email) {
      setFieldError(emailInput, "errEmailRequired");
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, "errEmailInvalid");
      valid = false;
    }

    if (!password) {
      setFieldError(passwordInput, "errPasswordRequired");
      valid = false;
    } else if (formType === "register" && password.length < 6) {
      setFieldError(passwordInput, "errPasswordLength");
      valid = false;
    }

    if (formType === "register" && confirmPasswordInput) {
      const confirmPassword = confirmPasswordInput.value;
      if (!confirmPassword) {
        setFieldError(confirmPasswordInput, "errConfirmRequired");
        valid = false;
      } else if (confirmPassword !== password) {
        setFieldError(confirmPasswordInput, "errPasswordMismatch");
        valid = false;
      }
    }

    return valid;
  }

  function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll("[data-toggle-target], [data-toggle-password]");
    toggleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-target") || btn.getAttribute("data-toggle-password");
        const input = document.getElementById(targetId);
        if (!input) return;

        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-pressed", show ? "true" : "false");
        btn.textContent = show ? t("authHidePassword", "Hide") : t("authShowPassword", "Show");
      });
    });
  }

  function refreshValidationTranslations() {
    [emailInput, passwordInput, confirmPasswordInput].forEach((inputEl) => {
      if (!inputEl) return;
      const errorEl = document.getElementById(inputEl.id + "Error");
      if (!errorEl) return;
      const key = errorEl.getAttribute("data-i18n-error-key");
      if (key) {
        errorEl.textContent = t(key, key);
      }
    });

    if (currentAlertState.key) {
      renderStatusAlert();
    }

    document.querySelectorAll("[data-toggle-target], [data-toggle-password]").forEach((btn) => {
      const targetId = btn.getAttribute("data-toggle-target") || btn.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      if (!input) return;
      btn.textContent = input.type === "text" ? t("authHidePassword", "Hide") : t("authShowPassword", "Show");
    });

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.textContent = t(submitBtn.getAttribute("data-i18n") || "", defaultSubmitText);
    }
  }

  function mapAuthErrorState(err) {
    if (!err) return { key: "authErrGeneric", isRaw: false };
    const code = err.code || "";
    const msg = String(err.message || "");
    if (code === "jansetu/firebase-not-configured") {
      return { key: "authErrFirebaseConfig", isRaw: false };
    }
    if (code === "auth/email-already-in-use") {
      return { key: "authErrEmailInUse", isRaw: false };
    }
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
      return { key: "authErrInvalidCredentials", isRaw: false };
    }
    if (code === "auth/too-many-requests") {
      return { key: "authErrTooManyRequests", isRaw: false };
    }
    if (code === "auth/network-request-failed") {
      return { key: "authErrNetwork", isRaw: false };
    }
    if (code === "auth/weak-password") {
      return { key: "errPasswordLength", isRaw: false };
    }
    if (/synchronize user with backend/i.test(msg)) {
      return { key: "authErrSyncFailed", isRaw: false };
    }
    if (msg) {
      return { key: msg, isRaw: true };
    }
    return { key: "authErrGeneric", isRaw: false };
  }

  [emailInput, passwordInput, confirmPasswordInput].forEach((inputEl) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
      setFieldError(inputEl, "");
      if (currentAlertState.type === "error") {
        setStatusAlert("", "");
      }
    });
  });

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatusAlert("", "");

    if (!validateForm()) {
      setStatusAlert("error", "errSummary");
      return;
    }

    if (!window.JANSETU_AUTH) {
      setStatusAlert("error", "authErrFirebaseConfig");
      return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    setSubmitting(true);

    try {
      if (formType === "register") {
        const result = await window.JANSETU_AUTH.registerWithEmail(email, password);
        localStorage.setItem("jansetu_user_email", result.user.email || email);
        if (result.dbUser && result.dbUser.role) {
          localStorage.setItem("jansetu_user_role", result.dbUser.role);
        }
        setStatusAlert("success", "authSuccessRegister");
        setTimeout(() => {
          window.location.href = "profile.html";
        }, 700);
        return;
      }

      const result = await window.JANSETU_AUTH.loginWithEmail(email, password);
      localStorage.setItem("jansetu_user_email", result.user.email || email);
      if (result.dbUser && result.dbUser.role) {
        localStorage.setItem("jansetu_user_role", result.dbUser.role);
      }
      setStatusAlert("success", "authSuccessLogin");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 700);
    } catch (err) {
      const mapped = mapAuthErrorState(err);
      setStatusAlert("error", mapped.key, mapped.isRaw);
    } finally {
      setSubmitting(false);
    }
  });

  window.addEventListener("jansetu:languageChanged", refreshValidationTranslations);
  initPasswordToggles();
})();
