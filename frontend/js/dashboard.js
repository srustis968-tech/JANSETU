/**
 * JANSETU - Citizen Dashboard (Live API Integration)
 * Fetches profile from GET /api/profile and recommendations from GET /api/recommendations
 * using the logged-in user's Firebase ID token.
 */

(function () {
  "use strict";

  const READ_NOTIFS_KEY = "jansetu_read_notifications";

  const navToggleEl = document.getElementById("navToggle");
  const navMenuEl = document.getElementById("navMenu");
  const navAuthEl = document.querySelector(".nav-auth");

  const welcomeTitleEl = document.getElementById("dashWelcomeTitle");
  const welcomeSubtitleEl = document.getElementById("dashWelcomeSubtitle");
  const profileCtaEl = document.getElementById("dashProfileCta");

  const completionValueEl = document.getElementById("dashCompletionValue");
  const completionFillEl = document.getElementById("dashCompletionFill");
  const completionNoteEl = document.getElementById("dashCompletionNote");
  const categoryValueEl = document.getElementById("dashCategoryValue");
  const districtNoteEl = document.getElementById("dashDistrictNote");

  const matchesValueEl = document.getElementById("dashMatchesValue");
  const matchesNoteEl = document.getElementById("dashMatchesNote");
  const alertsValueEl = document.getElementById("dashAlertsValue");

  const schemesListEl = document.getElementById("dashSchemesList");
  const notificationsListEl = document.getElementById("dashNotificationsList");
  const deadlinesListEl = document.getElementById("dashDeadlinesList");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const filterTabs = document.querySelectorAll(".dash-tab");

  let activeFilter = "potential_match";
  let userSelectedTab = false;
  let liveProfile = null;
  let liveRecommendations = [];
  let isAuthenticated = false;
  let loadErrorMessage = "";
  let isLoading = true;
  let authLoadInFlight = false;

  function getLang() {
    return localStorage.getItem("jansetu_lang") === "kn" ? "kn" : "en";
  }

  function t(key, fallback, vars) {
    if (window.JANSETU_I18N_UTILS) {
      return window.JANSETU_I18N_UTILS.t(key, fallback, vars);
    }
    const lang = getLang();
    const dictSource =
      typeof JANSETU_I18N !== "undefined"
        ? JANSETU_I18N
        : typeof TRANSLATIONS !== "undefined"
          ? TRANSLATIONS
          : null;

    if (
      dictSource &&
      dictSource[lang] &&
      Object.prototype.hasOwnProperty.call(dictSource[lang], key)
    ) {
      return dictSource[lang][key];
    }
    return fallback !== undefined ? fallback : key;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeCategoryKey(category) {
    const map = {
      students: "students",
      women: "women",
      personsWithDisabilities: "pwd",
      pwd: "pwd",
      seniorCitizens: "senior_citizens",
      senior_citizens: "senior_citizens"
    };
    return map[category] || category || "";
  }

  function getCategoryLabel(category) {
    const normalized = normalizeCategoryKey(category);
    const keyMap = {
      students: "catStudentsTitle",
      women: "catWomenTitle",
      pwd: "catPwdTitle",
      senior_citizens: "catSeniorTitle"
    };
    if (!normalized || !keyMap[normalized]) {
      return t("dashStatCategoryNone", "Not Selected");
    }
    return t(keyMap[normalized], category || "");
  }

  function normalizeStatusKey(status) {
    if (status === "Potential Match") return "potential_match";
    if (status === "Needs Verification") return "needs_verification";
    return null;
  }

  function getStatusMeta(statusKey) {
    if (statusKey === "potential_match") {
      return { badgeClass: "badge-match", badgeKey: "eligMatchBadge", fallback: "Potential Match" };
    }
    return { badgeClass: "badge-verify", badgeKey: "eligVerifyBadge", fallback: "Needs Verification" };
  }

  function formatDate(dateVal) {
    if (window.JANSETU_I18N_UTILS) {
      return window.JANSETU_I18N_UTILS.formatDate(dateVal, "deadlineRolling");
    }
    if (!dateVal) return t("deadlineRolling", "Check official portal");
    const parsed = new Date(dateVal);
    if (Number.isNaN(parsed.getTime())) return String(dateVal);
    return parsed.toLocaleDateString(getLang() === "kn" ? "kn-IN" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function getReadNotifications() {
    try {
      const parsed = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveReadNotifications(ids) {
    localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(ids));
  }

  function isFilled(val) {
    if (typeof val === "boolean") return true;
    if (typeof val === "number") return !Number.isNaN(val);
    return String(val || "").trim() !== "";
  }

  function calculateProfileCompletion(profile) {
    if (!profile) {
      return { percent: 0, isComplete: false, filled: 0, total: 7 };
    }

    const checks = [
      profile.fullName,
      profile.dateOfBirth,
      profile.gender,
      profile.district,
      profile.annualFamilyIncome,
      profile.mobileNumber,
      profile.category,
      profile.socialCategory,
      profile.karnatakaCasteCategory,
      profile.casteCertificateStatus
    ];

    if (profile.category === "students" && profile.studentDetails) {
      const s = profile.studentDetails;
      checks.push(
        s.educationLevel,
        s.institutionType,
        s.course,
        s.yearOfStudy,
        s.hostelResident,
        s.receivingOtherScholarship,
        s.hasDisability
      );
      if (s.hasDisability === true) {
        checks.push(s.disabilityPercentage, s.certificateStatus);
      }
    } else if (profile.category === "women" && profile.womenDetails) {
      const w = profile.womenDetails;
      checks.push(
        w.employmentStatus,
        w.occupation,
        w.maritalStatus,
        w.isHouseholdHead,
        w.skillTrainingInterest,
        w.bplCardHolder
      );
    } else if (profile.category === "personsWithDisabilities" && profile.disabilityDetails) {
      const d = profile.disabilityDetails;
      checks.push(
        d.disabilityPercentage,
        d.certificateStatus,
        d.disabilityType,
        d.assistanceRequirement,
        d.bplCardHolder
      );
    } else if (profile.category === "seniorCitizens" && profile.seniorCitizenDetails) {
      const sc = profile.seniorCitizenDetails;
      checks.push(
        sc.age,
        sc.pensionStatus,
        sc.bplCardHolder,
        sc.livingArrangement,
        sc.healthcareSupportNeeded
      );
    }

    const filled = checks.filter(isFilled).length;
    const total = checks.length || 1;
    const percent = Math.round((filled / total) * 100);

    return {
      percent,
      isComplete: percent >= 85,
      filled,
      total
    };
  }

  function getAuthHeader(token) {
    return {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    };
  }

  async function fetchProtectedPair(token) {
    const [profileRes, recRes] = await Promise.all([
      fetch(window.JANSETU_API_BASE_URL + "/api/profile", {
        headers: getAuthHeader(token)
      }),
      fetch(window.JANSETU_API_BASE_URL + "/api/recommendations", {
        headers: getAuthHeader(token)
      })
    ]);
    return { profileRes, recRes };
  }

  async function loadDashboardData() {
    if (authLoadInFlight) return;
    authLoadInFlight = true;
    isLoading = true;
    loadErrorMessage = "";
    renderDashboard();

    try {
      if (!window.JANSETU_AUTH || !window.JANSETU_API_BASE_URL) {
        isAuthenticated = false;
        liveProfile = null;
        liveRecommendations = [];
        return;
      }

      let token = await window.JANSETU_AUTH.getIdToken();
      if (!token) {
        isAuthenticated = false;
        liveProfile = null;
        liveRecommendations = [];
        return;
      }

      let { profileRes, recRes } = await fetchProtectedPair(token);

      if (profileRes.status === 401 || recRes.status === 401) {
        const refreshed = await window.JANSETU_AUTH.getIdToken(true);
        if (refreshed && refreshed !== token) {
          token = refreshed;
          ({ profileRes, recRes } = await fetchProtectedPair(token));
        }
      }

      if (profileRes.status === 401 || recRes.status === 401) {
        isAuthenticated = false;
        liveProfile = null;
        liveRecommendations = [];
        return;
      }

      isAuthenticated = true;

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        liveProfile = profileData.profile || null;
      } else if (profileRes.status === 404) {
        liveProfile = null;
      } else {
        const pErr = await profileRes.json().catch(() => ({}));
        throw new Error(pErr.message || "Failed to load saved profile.");
      }

      if (!recRes.ok) {
        const errBody = await recRes.json().catch(() => ({}));
        throw new Error(errBody.message || "Failed to load recommendations.");
      }

      const recData = await recRes.json();
      const rawRecs = Array.isArray(recData.recommendations) ? recData.recommendations : [];
      liveRecommendations = rawRecs.filter(
        (item) => normalizeStatusKey(item && item.eligibilityResult && item.eligibilityResult.status) !== null
      );

      syncInitialActiveTab();
    } catch (err) {
      loadErrorMessage = err && err.message ? err.message : t("schemesLoadError", "Unable to load recommendations.");
    } finally {
      isLoading = false;
      authLoadInFlight = false;
      renderDashboard();
    }
  }

  function syncInitialActiveTab() {
    if (userSelectedTab || liveRecommendations.length === 0) return;

    const matchCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "potential_match"
    ).length;
    const verifyCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "needs_verification"
    ).length;

    if (matchCount > 0) {
      activeFilter = "potential_match";
    } else if (verifyCount > 0) {
      activeFilter = "needs_verification";
    } else {
      activeFilter = "all";
    }

    filterTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-status-filter") === activeFilter);
    });
  }

  function updateFilterTabLabels() {
    const matchCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "potential_match"
    ).length;
    const verifyCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "needs_verification"
    ).length;
    const totalCount = liveRecommendations.length;

    filterTabs.forEach((tab) => {
      const filter = tab.getAttribute("data-status-filter");
      if (filter === "potential_match") {
        tab.textContent = `${t("eligMatchBadge", "Potential Match")} (${matchCount})`;
      } else if (filter === "needs_verification") {
        tab.textContent = `${t("eligVerifyBadge", "Needs Verification")} (${verifyCount})`;
      } else if (filter === "all") {
        tab.textContent = `${t("dashFilterAll", "All")} (${totalCount})`;
      }
      tab.classList.toggle("active", filter === activeFilter);
    });
  }

  function renderNavAuth() {
    if (!navAuthEl) return;
    const existingLogin = navAuthEl.querySelector('a[href="login.html"]');
    const existingSignOut = document.getElementById("dashSignOutBtn");

    if (isAuthenticated) {
      if (existingLogin) existingLogin.hidden = true;
      if (!existingSignOut) {
        const signOutBtn = document.createElement("button");
        signOutBtn.type = "button";
        signOutBtn.id = "dashSignOutBtn";
        signOutBtn.className = "btn btn-outline btn-sm";
        signOutBtn.textContent = t("authSignOut", "Sign Out");
        signOutBtn.addEventListener("click", async () => {
          if (window.JANSETU_AUTH && typeof window.JANSETU_AUTH.signOut === "function") {
            await window.JANSETU_AUTH.signOut();
          }
          localStorage.removeItem("jansetu_user_email");
          localStorage.removeItem("jansetu_user_role");
          window.location.href = "login.html";
        });
        navAuthEl.appendChild(signOutBtn);
      } else {
        existingSignOut.textContent = t("authSignOut", "Sign Out");
        existingSignOut.hidden = false;
      }
    } else {
      if (existingLogin) existingLogin.hidden = false;
      if (existingSignOut) existingSignOut.hidden = true;
    }
  }

  function renderSummaryCards() {
    const firebaseUser =
      window.JANSETU_AUTH && typeof window.JANSETU_AUTH.getCurrentUser === "function"
        ? window.JANSETU_AUTH.getCurrentUser()
        : null;
    const savedEmail = (firebaseUser && firebaseUser.email) || localStorage.getItem("jansetu_user_email") || "";
    const displayName =
      (liveProfile && liveProfile.fullName) ||
      (savedEmail ? savedEmail.split("@")[0] : "");

    if (welcomeTitleEl) {
      welcomeTitleEl.textContent = displayName
        ? t("dashWelcomeNamed", "Welcome back, {name}").replace("{name}", displayName)
        : t("dashWelcomeGuest", "Welcome to Your JANSETU Dashboard");
    }

    if (welcomeSubtitleEl) {
      if (liveProfile && liveProfile.category) {
        const catLabel = getCategoryLabel(liveProfile.category);
        const rawDistrict = liveProfile.district || "";
        const district = rawDistrict && window.JANSETU_I18N_UTILS
          ? window.JANSETU_I18N_UTILS.translateDistrict(rawDistrict)
          : rawDistrict || t("dashStatDistrictNone", "Not set");
        welcomeSubtitleEl.textContent = t(
          "dashWelcomeSubNamed",
          "Showing verified rule-based scheme recommendations for your {category} profile ({district})."
        )
          .replace("{category}", catLabel)
          .replace("{district}", district);
      } else {
        welcomeSubtitleEl.textContent = t(
          "dashWelcomeSubGuest",
          "Complete your citizen profile to see personalized rule-based eligibility recommendations across Karnataka schemes."
        );
      }
    }

    if (profileCtaEl) {
      profileCtaEl.textContent = liveProfile
        ? t("dashBtnEditProfile", "Update Profile")
        : t("dashBtnCompleteProfile", "Complete Profile");
    }

    const completion = calculateProfileCompletion(liveProfile);
    if (completionValueEl) {
      completionValueEl.textContent = completion.percent + "%";
    }
    if (completionFillEl) {
      completionFillEl.style.width = completion.percent + "%";
    }
    if (completionNoteEl) {
      if (!isAuthenticated) {
        completionNoteEl.textContent = t("dashAuthRequired", "Please sign in to load your profile.");
      } else if (!liveProfile) {
        completionNoteEl.textContent = t("dashStatIncompleteNote", "Complete profile for accurate matching");
      } else {
        completionNoteEl.textContent = `${completion.filled}/${completion.total} ${t(
          "dashStatCompleteNote",
          "profile fields saved in MongoDB"
        )}`;
      }
    }

    if (categoryValueEl) {
      categoryValueEl.textContent = liveProfile && liveProfile.category
        ? getCategoryLabel(liveProfile.category)
        : t("dashStatCategoryNone", "Not Selected");
    }

    if (districtNoteEl) {
      const rawDistrict = liveProfile && liveProfile.district ? liveProfile.district : "";
      const districtName = rawDistrict
        ? window.JANSETU_I18N_UTILS
          ? window.JANSETU_I18N_UTILS.translateDistrict(rawDistrict)
          : rawDistrict
        : t("dashStatDistrictNone", "Not set");
      districtNoteEl.textContent = `${t("dashStatDistrictLabel", "District")}: ${districtName}`;
    }

    const matchCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "potential_match"
    ).length;
    const verifyCount = liveRecommendations.filter(
      (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === "needs_verification"
    ).length;

    if (matchesValueEl) matchesValueEl.textContent = String(matchCount);
    if (matchesNoteEl) {
      if (!liveProfile) {
        matchesNoteEl.textContent = t("dashStatMatchesLiveNote", "Based on your saved profile", {
          total: liveRecommendations.length
        });
      } else {
        matchesNoteEl.textContent = t(
          "dashMatchesSummaryNote",
          "{total} eligible / verifiable ({verify} Needs Verification)",
          { total: liveRecommendations.length, verify: verifyCount }
        );
      }
    }

    const deadlineSchemes = liveRecommendations.filter((item) => item.scheme && item.scheme.applicationDeadline);
    if (alertsValueEl) alertsValueEl.textContent = String(deadlineSchemes.length);
  }

  function renderEmptyState(container, title, desc, ctaHref, ctaText) {
    container.innerHTML = `
      <div class="dash-empty-box">
        <h4>${escapeHtml(title)}</h4>
        ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
        ${
          ctaHref && ctaText
            ? `<a href="${escapeHtml(ctaHref)}" class="btn btn-primary btn-sm" style="margin-top:0.75rem;display:inline-flex;">${escapeHtml(
                ctaText
              )}</a>`
            : ""
        }
      </div>
    `;
  }

  function renderSchemes() {
    if (!schemesListEl) return;

    if (isLoading) {
      renderEmptyState(schemesListEl, t("loadingSchemes", "Loading verified schemes..."), "");
      return;
    }

    if (!isAuthenticated) {
      renderEmptyState(
        schemesListEl,
        t("dashAuthRequired", "Sign in required"),
        t("dashAuthRequiredDesc", "Please sign in with your JANSETU account to view personalized eligibility recommendations."),
        "login.html",
        t("navLogin", "Login")
      );
      return;
    }

    if (loadErrorMessage) {
      renderEmptyState(schemesListEl, t("schemesLoadError", "Could not load recommendations"), loadErrorMessage);
      return;
    }

    if (!liveProfile) {
      renderEmptyState(
        schemesListEl,
        t("dashNoProfileTitle", "Complete Your Citizen Profile"),
        t("dashNoProfileDesc", "Save your profile details so JANSETU can match your eligibility against verified schemes."),
        "profile.html",
        t("dashBtnCompleteProfile", "Complete Profile")
      );
      return;
    }

    const filtered =
      activeFilter === "all"
        ? liveRecommendations
        : liveRecommendations.filter(
            (item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) === activeFilter
          );

    if (filtered.length === 0) {
      if (liveRecommendations.length === 0) {
        renderEmptyState(
          schemesListEl,
          t("dashNoEligibleTitle", "No matching schemes found for your current profile"),
          t(
            "dashNoEligibleDesc",
            "Verified schemes where mandatory rules failed are automatically excluded. Update your profile if any details changed."
          ),
          "profile.html",
          t("dashBtnEditProfile", "Update Profile")
        );
      } else {
        renderEmptyState(
          schemesListEl,
          t("dashNoFilterMatchTitle", "No schemes in this tab"),
          t("dashNoFilterMatchDesc", "Switch to Needs Verification or All to view your recommended schemes.")
        );
      }
      return;
    }

    schemesListEl.innerHTML = filtered
      .map((entry) => {
        const rawScheme = entry.scheme || {};
        const scheme = window.JANSETU_I18N_UTILS ? window.JANSETU_I18N_UTILS.localizeScheme(rawScheme) : rawScheme;
        const elig = entry.eligibilityResult || {};
        const statusKey = normalizeStatusKey(elig.status);
        const meta = getStatusMeta(statusKey);
        const reasons = Array.isArray(elig.reasons) ? elig.reasons : [];
        const schemeSlug = encodeURIComponent(scheme.schemeId || scheme._id || "");
        const benefitsText = scheme.benefits || scheme.description || "";

        return `
          <article class="dash-scheme-card">
            <div class="dash-scheme-top">
              <div class="dash-scheme-badges">
                <span class="badge ${meta.badgeClass}">${escapeHtml(t(meta.badgeKey, meta.fallback))}</span>
                <span class="category-chip">${escapeHtml(
                  getCategoryLabel(
                    liveProfile &&
                      Array.isArray(scheme.categories) &&
                      scheme.categories.includes(liveProfile.category)
                      ? liveProfile.category
                      : scheme.category
                  )
                )}</span>
                ${
                  scheme.governmentType
                    ? `<span class="category-chip">${escapeHtml(
                        window.JANSETU_I18N_UTILS
                          ? window.JANSETU_I18N_UTILS.translateGovType(scheme.governmentType)
                          : scheme.governmentType
                      )}</span>`
                    : ""
                }
                ${
                  scheme.verificationStatus === "verified"
                    ? `<span class="badge badge-official">${escapeHtml(t("verifiedBadge", "Verified"))}</span>`
                    : ""
                }
              </div>
              <h4>${escapeHtml(scheme.name)}</h4>
              <p class="dash-scheme-dept">${escapeHtml(
                scheme.department || scheme.sourceName || t("deptFallback", "Government Portal")
              )}</p>
            </div>

            ${
              benefitsText
                ? `<p class="dash-scheme-benefits"><strong>${escapeHtml(
                    t("dashBenefitsLabel", "Benefits:")
                  )}</strong> ${escapeHtml(benefitsText)}</p>`
                : ""
            }

            ${
              reasons.length > 0
                ? `<div class="dash-reason-box">
                    <strong>${escapeHtml(t("dashReasonLabel", "Rule Match Reason:"))}</strong>
                    <ul style="margin:0.35rem 0 0 1.1rem;padding:0;">
                      ${reasons
                        .map((r) => {
                          const translatedReason = window.JANSETU_I18N_UTILS
                            ? window.JANSETU_I18N_UTILS.translateRuleReason(r)
                            : r;
                          return `<li>${escapeHtml(translatedReason)}</li>`;
                        })
                        .join("")}
                    </ul>
                  </div>`
                : ""
            }

            <div class="dash-scheme-footer">
              <span class="dash-deadline-tag">
                ${
                  scheme.applicationDeadline
                    ? `${escapeHtml(t("cardDeadlineLabel", "Deadline:"))} ${escapeHtml(
                        formatDate(scheme.applicationDeadline)
                      )}`
                    : !scheme.officialApplyUrl
                      ? escapeHtml(
                          String(scheme.applicationMode || "").trim().toLowerCase() === "offline"
                            ? t("applyOfflineHeading", "Application must be submitted offline")
                            : t("applyOnlineUnverifiedHeading", "Online application link requires verification")
                        )
                      : escapeHtml(t("deadlineRolling", "Check official portal"))
                }
              </span>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <a href="scheme-details.html?id=${schemeSlug}" class="btn btn-primary btn-sm">
                  ${escapeHtml(t("dashBtnSchemeDetails", "View Scheme Details"))}
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderNotifications() {
    if (!notificationsListEl) return;

    if (isLoading) {
      notificationsListEl.innerHTML = `<p style="color:var(--color-muted);font-size:0.9rem;">${escapeHtml(
        t("loadingSchemes", "Loading scheme alerts...")
      )}</p>`;
      return;
    }

    if (!isAuthenticated || !liveProfile) {
      notificationsListEl.innerHTML = `<p style="color:var(--color-muted);font-size:0.9rem;">${escapeHtml(
        t("dashNoNotifications", "Save your profile to view personalized scheme alerts.")
      )}</p>`;
      return;
    }

    const readIds = getReadNotifications();
    const alerts = liveRecommendations
      .filter((item) => normalizeStatusKey(item.eligibilityResult && item.eligibilityResult.status) !== null)
      .slice(0, 5);

    if (alerts.length === 0) {
      notificationsListEl.innerHTML = `<p style="color:var(--color-muted);font-size:0.9rem;">${escapeHtml(
        t("dashNoNotifications", "No scheme alerts available for your current profile.")
      )}</p>`;
      return;
    }

    notificationsListEl.innerHTML = alerts
      .map((item) => {
        const rawScheme = item.scheme || {};
        const scheme = window.JANSETU_I18N_UTILS ? window.JANSETU_I18N_UTILS.localizeScheme(rawScheme) : rawScheme;
        const elig = item.eligibilityResult || {};
        const statusKey = normalizeStatusKey(elig.status);
        const meta = getStatusMeta(statusKey);
        const notifId = "rec-" + (scheme.schemeId || scheme._id || "");
        const isUnread = !readIds.includes(notifId);
        const schemeSlug = encodeURIComponent(scheme.schemeId || scheme._id || "");
        const rawSummaryReason =
          Array.isArray(elig.reasons) && elig.reasons.length > 0
            ? elig.reasons[elig.reasons.length - 1]
            : scheme.benefits || "";
        const summaryReason =
          Array.isArray(elig.reasons) && elig.reasons.length > 0 && window.JANSETU_I18N_UTILS
            ? window.JANSETU_I18N_UTILS.translateRuleReason(rawSummaryReason)
            : rawSummaryReason;

        return `
          <article class="dash-feed-item ${isUnread ? "is-unread" : ""}">
            <div class="dash-feed-meta">
              <span class="badge ${meta.badgeClass}">${escapeHtml(t(meta.badgeKey, meta.fallback))}</span>
              <span>${escapeHtml(scheme.sourceName || "")}</span>
            </div>
            <h4><a href="scheme-details.html?id=${schemeSlug}" style="color:inherit;text-decoration:none;">${escapeHtml(
              scheme.name
            )}</a></h4>
            <p>${escapeHtml(summaryReason)}</p>
          </article>
        `;
      })
      .join("");
  }

  function renderDeadlines() {
    if (!deadlinesListEl) return;

    const withDeadlines = liveRecommendations
      .map((item) => item.scheme)
      .filter((s) => s && s.applicationDeadline)
      .sort((a, b) => new Date(a.applicationDeadline) - new Date(b.applicationDeadline));

    if (withDeadlines.length === 0) {
      deadlinesListEl.innerHTML = `<p style="color:var(--color-muted);font-size:0.9rem;">${escapeHtml(
        t("dashNoDeadlines", "No fixed closing dates published for your recommended schemes.")
      )}</p>`;
      return;
    }

    deadlinesListEl.innerHTML = withDeadlines
      .slice(0, 5)
      .map((rawScheme) => {
        const scheme = window.JANSETU_I18N_UTILS ? window.JANSETU_I18N_UTILS.localizeScheme(rawScheme) : rawScheme;
        const schemeSlug = encodeURIComponent(scheme.schemeId || scheme._id || "");
        return `
          <article class="dash-feed-item">
            <div class="dash-feed-meta">
              <span class="dash-feed-tag">${escapeHtml(getCategoryLabel(scheme.category))}</span>
              <span>${escapeHtml(formatDate(scheme.applicationDeadline))}</span>
            </div>
            <h4>${escapeHtml(scheme.name)}</h4>
            <p>${escapeHtml(scheme.sourceName || "")}</p>
            <a href="scheme-details.html?id=${schemeSlug}" style="font-size:0.84rem;font-weight:700;color:var(--color-navy);display:inline-block;margin-top:0.35rem;">
              ${escapeHtml(t("dashBtnSchemeDetails", "View Scheme Details"))}
            </a>
          </article>
        `;
      })
      .join("");
  }

  function renderDashboard() {
    renderNavAuth();
    renderSummaryCards();
    updateFilterTabLabels();
    renderSchemes();
    renderNotifications();
    renderDeadlines();
  }

  if (navToggleEl && navMenuEl) {
    navToggleEl.addEventListener("click", () => {
      const isOpen = navMenuEl.classList.toggle("is-open");
      navToggleEl.setAttribute("aria-expanded", String(isOpen));
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      userSelectedTab = true;
      activeFilter = tab.getAttribute("data-status-filter") || "potential_match";
      updateFilterTabLabels();
      renderSchemes();
    });
  });

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
      const ids = liveRecommendations.map(
        (item) => "rec-" + ((item.scheme && (item.scheme.schemeId || item.scheme._id)) || "")
      );
      saveReadNotifications(ids);
      renderNotifications();
    });
  }

  window.addEventListener("jansetu:languageChanged", renderDashboard);

  if (window.JANSETU_AUTH && typeof window.JANSETU_AUTH.onAuthStateChanged === "function") {
    window.JANSETU_AUTH.onAuthStateChanged(() => {
      loadDashboardData();
    });
  } else {
    loadDashboardData();
  }
})();
