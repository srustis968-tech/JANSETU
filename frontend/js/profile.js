(function () {
  const STORAGE_LANG_KEY = "jansetu_lang";
  const STORAGE_TOKEN_KEY = "jansetu_firebase_id_token";
  const API_BASE_URL = window.JANSETU_API_BASE_URL || "http://localhost:5000";

  let currentLang = localStorage.getItem(STORAGE_LANG_KEY) === "kn" ? "kn" : "en";
  let hasExistingProfile = false;

  const langButtons = document.querySelectorAll(".lang-btn");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const profileForm = document.getElementById("profileForm");
  const statusAlert = document.getElementById("profileStatusAlert");
  const resetBtn = document.getElementById("resetProfileBtn");
  const saveBtn = profileForm ? profileForm.querySelector('button[type="submit"]') : null;

  const dobInput = document.getElementById("dob");
  const seniorAgeInput = document.getElementById("seniorAge");
  const categoryRadios = document.querySelectorAll('input[name="beneficiaryCategory"]');
  const categorySections = document.querySelectorAll("[data-category-section]");
  const categoryPlaceholder = document.getElementById("categoryPlaceholder");

  const percentText = document.getElementById("profilePercentText");
  const progressBar = document.getElementById("profileProgressBar");
  const progressFill = document.getElementById("profileProgressFill");

  const activeFieldErrors = {};
  let activeAlertState = null; // { type: 'success'|'error', key?: string, rawMessage?: string, showDashboardLink?: boolean }

  const FRONTEND_TO_API_CATEGORY = {
    students: "students",
    women: "women",
    pwd: "personsWithDisabilities",
    senior_citizens: "seniorCitizens"
  };

  const API_TO_FRONTEND_CATEGORY = {
    students: "students",
    women: "women",
    personsWithDisabilities: "pwd",
    pwd: "pwd",
    seniorCitizens: "senior_citizens",
    senior_citizens: "senior_citizens"
  };

  const CATEGORY_REQUIRED_FIELDS = {
    students: ["educationLevel", "institutionType", "course", "yearOfStudy", "hostelResident", "receivingOtherScholarship", "studentHasDisability"],
    women: ["employmentStatus", "occupation", "maritalStatus", "isHouseholdHead", "skillTrainingInterest", "womenBplCardHolder"],
    pwd: ["disabilityPercentage", "certificateStatus", "disabilityType", "assistanceRequirement", "pwdBplCardHolder"],
    senior_citizens: ["seniorAge", "pensionStatus", "bplCardHolder", "livingArrangement", "healthcareSupportNeeded"]
  };

  function t(key) {
    const dict = JANSETU_I18N[currentLang] || JANSETU_I18N.en;
    return dict[key] || JANSETU_I18N.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = lang === "kn" ? "kn" : "en";
    localStorage.setItem(STORAGE_LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;

    langButtons.forEach((btn) => {
      const isSelected = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      el.setAttribute("title", t(key));
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      el.setAttribute("aria-label", t(key));
    });

    Object.keys(activeFieldErrors).forEach((fieldId) => {
      const errEl = document.getElementById(`${fieldId}Error`);
      if (errEl && activeFieldErrors[fieldId]) {
        errEl.textContent = t(activeFieldErrors[fieldId]);
      }
    });

    if (saveBtn) {
      saveBtn.textContent = t(saveBtn.disabled ? "profSavingBtn" : "profSaveBtn");
    }

    if (activeAlertState && statusAlert) {
      renderStatusAlert();
    }
  }

  function renderStatusAlert() {
    if (!statusAlert || !activeAlertState) return;
    statusAlert.className = `form-alert ${
      activeAlertState.type === "success" ? "form-alert-success" : "form-alert-error"
    }`;
    statusAlert.textContent = activeAlertState.rawMessage || t(activeAlertState.key);

    if (activeAlertState.type === "success" && activeAlertState.showDashboardLink) {
      const linkWrap = document.createElement("div");
      linkWrap.style.marginTop = "0.65rem";
      const link = document.createElement("a");
      link.href = "dashboard.html";
      link.className = "btn btn-primary btn-sm";
      link.textContent = `${t("profGoDashboard")} →`;
      linkWrap.appendChild(link);
      statusAlert.appendChild(linkWrap);
    }

    statusAlert.hidden = false;
  }

  function getSelectedCategory() {
    const checked = document.querySelector('input[name="beneficiaryCategory"]:checked');
    return checked ? checked.value : "";
  }

  function calculateAgeFromDob(dobStr) {
    if (!dobStr) return null;
    const birth = new Date(`${dobStr}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    if (birth > today) return -1;

    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age -= 1;
    }
    return age;
  }

  function syncSeniorAgeFromDob() {
    if (!dobInput || !seniorAgeInput) return;
    const age = calculateAgeFromDob(dobInput.value);
    if (age !== null && age >= 0) {
      seniorAgeInput.value = String(age);
    }
  }

  function toggleStudentDisabilityFields(hasDisabilityVal) {
    const pctGroup = document.getElementById("studentDisabilityPercentGroup");
    const certGroup = document.getElementById("studentDisabilityCertGroup");
    const pctInput = document.getElementById("studentDisabilityPercentage");
    const certSelect = document.getElementById("studentDisabilityCert");
    const show = hasDisabilityVal === "yes" && getSelectedCategory() === "students";

    if (pctGroup) pctGroup.hidden = !show;
    if (certGroup) certGroup.hidden = !show;
    if (pctInput) {
      pctInput.disabled = !show;
      if (!show) clearFieldError("studentDisabilityPercentage");
    }
    if (certSelect) {
      certSelect.disabled = !show;
      if (!show) clearFieldError("studentDisabilityCert");
    }
  }

  function toggleCategorySection(category) {
    if (categoryPlaceholder) {
      categoryPlaceholder.hidden = Boolean(category);
    }

    categorySections.forEach((section) => {
      const isMatch = section.getAttribute("data-category-section") === category;
      section.hidden = !isMatch;
      section.querySelectorAll("input, select").forEach((el) => {
        el.disabled = !isMatch;
        if (!isMatch) {
          clearFieldError(el.id);
        }
      });
    });

    const stuDisEl = document.getElementById("studentHasDisability");
    toggleStudentDisabilityFields(stuDisEl ? stuDisEl.value : "");

    if (category === "senior_citizens" && (!seniorAgeInput.value || dobInput.value)) {
      syncSeniorAgeFromDob();
    }

    updateCompletionProgress();
  }

  function setFieldError(fieldId, errorKey) {
    if (!fieldId) return;
    const errEl = document.getElementById(`${fieldId}Error`);
    const input = document.getElementById(fieldId);

    if (errorKey) {
      activeFieldErrors[fieldId] = errorKey;
      if (input) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
      }
      if (errEl) errEl.textContent = t(errorKey);
    } else {
      clearFieldError(fieldId);
    }
  }

  function clearFieldError(fieldId) {
    if (!fieldId) return;
    delete activeFieldErrors[fieldId];
    const input = document.getElementById(fieldId);
    const errEl = document.getElementById(`${fieldId}Error`);
    if (input) {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
    }
    if (errEl) errEl.textContent = "";
  }

  function sanitizeApiErrorMessage(rawMessage) {
    if (!rawMessage || typeof rawMessage !== "string") return "";
    if (/ssl routines|tlsv1 alert|ssl alert|openssl|MongoServerSelectionError|MongoNetworkError|MongooseError|buffering timed out|ECONNREFUSED|at\s+\w+\.\w+\s*\(/i.test(rawMessage)) {
      return "";
    }
    return rawMessage;
  }

  function showStatusAlert(type, key, showDashboardLink, rawMessage) {
    if (!statusAlert) return;
    activeAlertState = {
      type,
      key,
      rawMessage: sanitizeApiErrorMessage(rawMessage),
      showDashboardLink: Boolean(showDashboardLink)
    };
    renderStatusAlert();
  }

  function clearStatusAlert() {
    if (!statusAlert) return;
    activeAlertState = null;
    statusAlert.hidden = true;
    statusAlert.textContent = "";
  }

  function updateCompletionProgress() {
    const commonFields = [
      "fullName",
      "dob",
      "gender",
      "district",
      "annualIncome",
      "mobileNumber",
      "socialCategory",
      "karnatakaCasteCategory",
      "casteCertificateStatus"
    ];
    const selectedCategory = getSelectedCategory();
    const categoryFields = [...(CATEGORY_REQUIRED_FIELDS[selectedCategory] || [])];
    if (
      selectedCategory === "students" &&
      document.getElementById("studentHasDisability") &&
      document.getElementById("studentHasDisability").value === "yes"
    ) {
      categoryFields.push("studentDisabilityPercentage", "studentDisabilityCert");
    }
    const totalCount = commonFields.length + 1 + (categoryFields.length || 5);

    let filledCount = 0;
    commonFields.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.value.trim() !== "") filledCount += 1;
    });

    if (selectedCategory) {
      filledCount += 1;
      categoryFields.forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.disabled && el.value.trim() !== "") filledCount += 1;
      });
    }

    const percent = Math.min(100, Math.round((filledCount / totalCount) * 100));
    if (percentText) percentText.textContent = `${percent}%`;
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    return percent;
  }

  function validateField(fieldId) {
    const el = document.getElementById(fieldId);
    const val = el ? el.value.trim() : "";

    switch (fieldId) {
      case "fullName":
        return val.length >= 2 ? null : "errNameRequired";
      case "dob": {
        const age = calculateAgeFromDob(val);
        return age === null || age < 0 ? "errDobRequired" : null;
      }
      case "gender":
        return val ? null : "errGenderRequired";
      case "district":
        return val ? null : "errDistrictRequired";
      case "annualIncome": {
        if (val === "") return "errIncomeRequired";
        const num = Number(val);
        return Number.isNaN(num) || num < 0 ? "errIncomeRequired" : null;
      }
      case "mobileNumber":
        if (!val) return "errMobileRequired";
        return /^[6-9]\d{9}$/.test(val) ? null : "errMobileInvalid";
      case "socialCategory":
        return val ? null : "errSocialCategoryRequired";
      case "karnatakaCasteCategory":
        return val ? null : "errKarCasteRequired";
      case "casteCertificateStatus":
        return val ? null : "errCasteCertRequired";
      case "educationLevel":
        return val ? null : "errEduLevelRequired";
      case "institutionType":
        return val ? null : "errInstTypeRequired";
      case "course":
        return val.length >= 2 ? null : "errCourseRequired";
      case "yearOfStudy":
        return val ? null : "errYearStudyRequired";
      case "hostelResident":
      case "receivingOtherScholarship":
      case "studentHasDisability":
      case "isHouseholdHead":
      case "skillTrainingInterest":
      case "womenBplCardHolder":
      case "pwdBplCardHolder":
      case "bplCardHolder":
      case "healthcareSupportNeeded":
        return val ? null : "errSelectYesNo";
      case "studentDisabilityPercentage": {
        const hasDisEl = document.getElementById("studentHasDisability");
        if (!hasDisEl || hasDisEl.value !== "yes") return null;
        const pct = Number(val);
        return val === "" || Number.isNaN(pct) || pct < 1 || pct > 100 ? "errPwdPercentInvalid" : null;
      }
      case "studentDisabilityCert": {
        const hasDisEl = document.getElementById("studentHasDisability");
        if (!hasDisEl || hasDisEl.value !== "yes") return null;
        return val ? null : "errPwdCertRequired";
      }
      case "previousMarks": {
        if (val === "") return null;
        const marks = Number(val);
        return Number.isNaN(marks) || marks < 0 || marks > 100 ? "errMarksInvalid" : null;
      }
      case "employmentStatus":
        return val ? null : "errEmpStatusRequired";
      case "occupation":
        return val.length >= 2 ? null : "errOccupationRequired";
      case "maritalStatus":
        return val ? null : "errMaritalRequired";
      case "disabilityPercentage": {
        const pct = Number(val);
        return val === "" || Number.isNaN(pct) || pct < 1 || pct > 100 ? "errPwdPercentInvalid" : null;
      }
      case "certificateStatus":
        return val ? null : "errPwdCertRequired";
      case "disabilityType":
        return val ? null : "errPwdTypeRequired";
      case "assistanceRequirement":
        return val ? null : "errPwdAssistRequired";
      case "seniorAge": {
        const age = Number(val);
        return val === "" || Number.isNaN(age) || age < 60 || age > 120 ? "errSeniorAgeInvalid" : null;
      }
      case "pensionStatus":
        return val ? null : "errPensionStatusRequired";
      case "livingArrangement":
        return val ? null : "errLivingArrRequired";
      default:
        return null;
    }
  }

  function validateProfileForm() {
    const commonIds = [
      "fullName",
      "dob",
      "gender",
      "district",
      "annualIncome",
      "mobileNumber",
      "socialCategory",
      "karnatakaCasteCategory",
      "casteCertificateStatus"
    ];
    const selectedCategory = getSelectedCategory();
    let firstInvalidId = null;

    commonIds.forEach((id) => {
      const err = validateField(id);
      setFieldError(id, err);
      if (err && !firstInvalidId) firstInvalidId = id;
    });

    if (!selectedCategory) {
      setFieldError("beneficiaryCategory", "errCategoryRequired");
      if (!firstInvalidId) firstInvalidId = "catStudents";
    } else {
      clearFieldError("beneficiaryCategory");
      const catFields = [...(CATEGORY_REQUIRED_FIELDS[selectedCategory] || [])];
      if (selectedCategory === "students") {
        catFields.push("previousMarks");
        if (
          document.getElementById("studentHasDisability") &&
          document.getElementById("studentHasDisability").value === "yes"
        ) {
          catFields.push("studentDisabilityPercentage", "studentDisabilityCert");
        }
      }
      catFields.forEach((id) => {
        const err = validateField(id);
        setFieldError(id, err);
        if (err && !firstInvalidId) firstInvalidId = id;
      });
    }

    if (firstInvalidId) {
      showStatusAlert("error", "errSummary", false);
      const target = document.getElementById(firstInvalidId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.focus();
      }
      return false;
    }

    return true;
  }

  async function getFirebaseIdToken(forceRefresh) {
    if (window.JANSETU_AUTH && typeof window.JANSETU_AUTH.getIdToken === "function") {
      return window.JANSETU_AUTH.getIdToken(forceRefresh);
    }
    if (
      window.firebase &&
      typeof window.firebase.auth === "function" &&
      window.firebase.auth().currentUser
    ) {
      return window.firebase.auth().currentUser.getIdToken(Boolean(forceRefresh));
    }
    return sessionStorage.getItem(STORAGE_TOKEN_KEY) || "";
  }

  function toYesNo(val) {
    if (val === true || val === "yes") return "yes";
    if (val === false || val === "no") return "no";
    return "";
  }

  function buildApiPayload() {
    const selectedCategory = getSelectedCategory();
    const apiCategory = FRONTEND_TO_API_CATEGORY[selectedCategory] || selectedCategory;

    const payload = {
      fullName: document.getElementById("fullName").value.trim(),
      dateOfBirth: document.getElementById("dob").value,
      gender: document.getElementById("gender").value,
      district: document.getElementById("district").value,
      annualFamilyIncome: Number(document.getElementById("annualIncome").value),
      mobileNumber: document.getElementById("mobileNumber").value.trim(),
      category: apiCategory,
      socialCategory: document.getElementById("socialCategory").value || undefined,
      karnatakaCasteCategory: document.getElementById("karnatakaCasteCategory").value || undefined,
      casteCertificateStatus: document.getElementById("casteCertificateStatus").value || undefined
    };

    if (apiCategory === "students") {
      const marksRaw = document.getElementById("previousMarks").value.trim();
      const hasDisVal = document.getElementById("studentHasDisability").value;
      const hasDisability = hasDisVal === "yes";
      const stuPctRaw = document.getElementById("studentDisabilityPercentage").value.trim();
      payload.studentDetails = {
        educationLevel: document.getElementById("educationLevel").value,
        institutionType: document.getElementById("institutionType").value,
        course: document.getElementById("course").value.trim(),
        yearOfStudy: document.getElementById("yearOfStudy").value,
        hostelResident: document.getElementById("hostelResident").value === "yes",
        receivingOtherScholarship:
          document.getElementById("receivingOtherScholarship").value === "yes",
        marksPercentage: marksRaw !== "" ? Number(marksRaw) : undefined,
        hasDisability: hasDisVal ? hasDisability : undefined,
        disabilityPercentage: hasDisability && stuPctRaw !== "" ? Number(stuPctRaw) : undefined,
        certificateStatus: hasDisability
          ? document.getElementById("studentDisabilityCert").value
          : undefined
      };
    } else if (apiCategory === "women") {
      payload.womenDetails = {
        employmentStatus: document.getElementById("employmentStatus").value,
        occupation: document.getElementById("occupation").value.trim(),
        maritalStatus: document.getElementById("maritalStatus").value,
        isHouseholdHead: document.getElementById("isHouseholdHead").value === "yes",
        skillTrainingInterest: document.getElementById("skillTrainingInterest").value === "yes",
        bplCardHolder: document.getElementById("womenBplCardHolder").value === "yes"
      };
    } else if (apiCategory === "personsWithDisabilities") {
      payload.disabilityDetails = {
        disabilityPercentage: Number(document.getElementById("disabilityPercentage").value),
        certificateStatus: document.getElementById("certificateStatus").value,
        disabilityType: document.getElementById("disabilityType").value,
        assistanceRequirement: document.getElementById("assistanceRequirement").value,
        bplCardHolder: document.getElementById("pwdBplCardHolder").value === "yes"
      };
    } else if (apiCategory === "seniorCitizens") {
      payload.seniorCitizenDetails = {
        age: Number(document.getElementById("seniorAge").value),
        pensionStatus: document.getElementById("pensionStatus").value,
        bplCardHolder: document.getElementById("bplCardHolder").value === "yes",
        livingArrangement: document.getElementById("livingArrangement").value,
        healthcareSupportNeeded:
          document.getElementById("healthcareSupportNeeded").value === "yes"
      };
    }

    return payload;
  }

  function populateFormFromProfile(profile) {
    if (!profile || typeof profile !== "object") {
      toggleCategorySection("");
      return;
    }

    document.getElementById("fullName").value = profile.fullName || "";
    document.getElementById("dob").value = profile.dateOfBirth
      ? String(profile.dateOfBirth).slice(0, 10)
      : "";
    document.getElementById("gender").value = profile.gender || "";
    document.getElementById("district").value = profile.district || "";
    document.getElementById("annualIncome").value =
      profile.annualFamilyIncome !== undefined && profile.annualFamilyIncome !== null
        ? String(profile.annualFamilyIncome)
        : "";
    document.getElementById("mobileNumber").value = profile.mobileNumber || "";
    document.getElementById("socialCategory").value = profile.socialCategory || "";
    document.getElementById("karnatakaCasteCategory").value = profile.karnatakaCasteCategory || "";
    document.getElementById("casteCertificateStatus").value = profile.casteCertificateStatus || "";

    const frontendCategory = API_TO_FRONTEND_CATEGORY[profile.category] || "";
    const radio = frontendCategory
      ? document.querySelector(`input[name="beneficiaryCategory"][value="${frontendCategory}"]`)
      : null;

    if (!radio) {
      toggleCategorySection("");
      return;
    }

    radio.checked = true;
    toggleCategorySection(frontendCategory);

    if (frontendCategory === "students" && profile.studentDetails) {
      const s = profile.studentDetails;
      document.getElementById("educationLevel").value = s.educationLevel || "";
      document.getElementById("institutionType").value = s.institutionType || "";
      document.getElementById("course").value = s.course || "";
      document.getElementById("yearOfStudy").value = s.yearOfStudy || "";
      document.getElementById("hostelResident").value = toYesNo(s.hostelResident);
      document.getElementById("receivingOtherScholarship").value = toYesNo(
        s.receivingOtherScholarship
      );
      document.getElementById("previousMarks").value =
        s.marksPercentage !== undefined && s.marksPercentage !== null
          ? String(s.marksPercentage)
          : "";
      const stuHasDisEl = document.getElementById("studentHasDisability");
      if (stuHasDisEl) {
        stuHasDisEl.value = toYesNo(s.hasDisability);
        toggleStudentDisabilityFields(stuHasDisEl.value);
      }
      document.getElementById("studentDisabilityPercentage").value =
        s.disabilityPercentage !== undefined && s.disabilityPercentage !== null
          ? String(s.disabilityPercentage)
          : "";
      document.getElementById("studentDisabilityCert").value = s.certificateStatus || "";
    } else if (frontendCategory === "women" && profile.womenDetails) {
      const w = profile.womenDetails;
      document.getElementById("employmentStatus").value = w.employmentStatus || "";
      document.getElementById("occupation").value = w.occupation || "";
      document.getElementById("maritalStatus").value = w.maritalStatus || "";
      document.getElementById("isHouseholdHead").value = toYesNo(w.isHouseholdHead);
      document.getElementById("skillTrainingInterest").value = toYesNo(w.skillTrainingInterest);
      document.getElementById("womenBplCardHolder").value = toYesNo(w.bplCardHolder);
    } else if (frontendCategory === "pwd" && profile.disabilityDetails) {
      const d = profile.disabilityDetails;
      document.getElementById("disabilityPercentage").value =
        d.disabilityPercentage !== undefined && d.disabilityPercentage !== null
          ? String(d.disabilityPercentage)
          : "";
      document.getElementById("certificateStatus").value = d.certificateStatus || "";
      document.getElementById("disabilityType").value = d.disabilityType || "";
      document.getElementById("assistanceRequirement").value = d.assistanceRequirement || "";
      document.getElementById("pwdBplCardHolder").value = toYesNo(d.bplCardHolder);
    } else if (frontendCategory === "senior_citizens" && profile.seniorCitizenDetails) {
      const sc = profile.seniorCitizenDetails;
      document.getElementById("seniorAge").value =
        sc.age !== undefined && sc.age !== null ? String(sc.age) : "";
      document.getElementById("pensionStatus").value = sc.pensionStatus || "";
      document.getElementById("bplCardHolder").value = toYesNo(sc.bplCardHolder);
      document.getElementById("livingArrangement").value = sc.livingArrangement || "";
      document.getElementById("healthcareSupportNeeded").value = toYesNo(
        sc.healthcareSupportNeeded
      );
    }

    updateCompletionProgress();
  }

  async function loadProfileFromApi() {
    toggleCategorySection("");

    try {
      let token = await getFirebaseIdToken();
      if (!token) {
        showStatusAlert("error", "profAuthRequired", false);
        return;
      }

      let response = await fetch(`${API_BASE_URL}/api/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        const refreshed = await getFirebaseIdToken(true);
        if (refreshed && refreshed !== token) {
          token = refreshed;
          response = await fetch(`${API_BASE_URL}/api/profile`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
        }
      }

      if (response.status === 404) {
        hasExistingProfile = false;
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        showStatusAlert("error", "profLoadError", false, data.message);
        return;
      }

      if (data && data.profile) {
        hasExistingProfile = true;
        populateFormFromProfile(data.profile);
      }
    } catch (_error) {
      showStatusAlert("error", "profLoadError", false);
    }
  }

  function setSavingState(isSaving) {
    if (!saveBtn) return;
    saveBtn.disabled = isSaving;
    saveBtn.textContent = t(isSaving ? "profSavingBtn" : "profSaveBtn");
  }

  // Event Listeners
  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        if (window.innerWidth <= 768 && navMenu.classList.contains("is-open")) {
          navMenu.classList.remove("is-open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  categoryRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      clearFieldError("beneficiaryCategory");
      toggleCategorySection(radio.value);
    });
  });

  const stuHasDisabilityEl = document.getElementById("studentHasDisability");
  if (stuHasDisabilityEl) {
    stuHasDisabilityEl.addEventListener("change", () => {
      toggleStudentDisabilityFields(stuHasDisabilityEl.value);
      updateCompletionProgress();
    });
  }

  if (dobInput) {
    dobInput.addEventListener("change", () => {
      if (getSelectedCategory() === "senior_citizens") {
        syncSeniorAgeFromDob();
        if (activeFieldErrors.seniorAge) {
          setFieldError("seniorAge", validateField("seniorAge"));
        }
      }
      updateCompletionProgress();
    });
  }

  if (profileForm) {
    profileForm.addEventListener("input", (e) => {
      const target = e.target;
      if (target && target.id && activeFieldErrors[target.id]) {
        setFieldError(target.id, validateField(target.id));
      }
      updateCompletionProgress();
    });

    profileForm.addEventListener("change", (e) => {
      const target = e.target;
      if (target && target.id && activeFieldErrors[target.id]) {
        setFieldError(target.id, validateField(target.id));
      }
      updateCompletionProgress();
    });

    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearStatusAlert();

      if (!validateProfileForm()) {
        return;
      }

      let token = await getFirebaseIdToken();
      if (!token) {
        showStatusAlert("error", "profAuthRequired", false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const payload = buildApiPayload();
      const method = hasExistingProfile ? "PUT" : "POST";

      setSavingState(true);
      try {
        let response = await fetch(`${API_BASE_URL}/api/profile`, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (response.status === 401) {
          const refreshed = await getFirebaseIdToken(true);
          if (refreshed && refreshed !== token) {
            token = refreshed;
            response = await fetch(`${API_BASE_URL}/api/profile`, {
              method,
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(payload)
            });
          }
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 409) {
            hasExistingProfile = true;
          }
          showStatusAlert("error", "profSaveError", false, data.message);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        hasExistingProfile = true;
        showStatusAlert(
          "success",
          method === "PUT" ? "profSuccessUpdated" : "profSuccessSaved",
          true
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 900);
      } catch (_error) {
        showStatusAlert("error", "profSaveError", false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } finally {
        setSavingState(false);
      }
    });
  }

  if (resetBtn && profileForm) {
    resetBtn.addEventListener("click", () => {
      profileForm.reset();
      Object.keys(activeFieldErrors).forEach((id) => clearFieldError(id));
      clearStatusAlert();
      toggleCategorySection("");
      updateCompletionProgress();
    });
  }

  // Initialize
  applyLanguage(currentLang);
  loadProfileFromApi();
})();
