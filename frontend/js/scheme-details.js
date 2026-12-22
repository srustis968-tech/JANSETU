/**
 * JANSETU - Reusable Scheme Details Renderer (Live MongoDB API)
 * Fetches GET /api/schemes/:id and renders full verified scheme metadata.
 */

(function () {
  "use strict";

  const rootEl = document.getElementById("schemeDetailsRoot");
  if (!rootEl) return;

  let currentScheme = null;
  let isLoading = true;
  let notFoundError = false;
  let loadErrorMsg = "";
  let loadErrorKey = "";

  function getLang() {
    return localStorage.getItem("jansetu_lang") === "kn" ? "kn" : "en";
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

  function getValidHttpUrl(rawUrl) {
    const cleaned = String(rawUrl || "").trim();
    if (!cleaned) return "";
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
      return "";
    } catch (_) {
      return "";
    }
  }

  function getCategoryLabel(category) {
    const keyMap = {
      students: "catStudentsTitle",
      women: "catWomenTitle",
      personsWithDisabilities: "catPwdTitle",
      pwd: "catPwdTitle",
      seniorCitizens: "catSeniorTitle",
      senior_citizens: "catSeniorTitle"
    };
    return t(keyMap[category] || category, category || "");
  }

  function getSchemeIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("id") || "").trim();
  }

  function formatDeadline(deadlineVal) {
    if (window.JANSETU_I18N_UTILS) {
      return window.JANSETU_I18N_UTILS.formatDate(deadlineVal, "deadlineRolling");
    }
    if (!deadlineVal) return t("deadlineRolling", "Check official portal");
    const parsed = new Date(deadlineVal);
    if (Number.isNaN(parsed.getTime())) return String(deadlineVal);
    return parsed.toLocaleDateString(getLang() === "kn" ? "kn-IN" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function buildEligibilityBullets(elig) {
    if (!elig || typeof elig !== "object") {
      return [t("sdEligFallback", "See official government portal for detailed eligibility rules.")];
    }

    const utils = window.JANSETU_I18N_UTILS;
    const items = [];
    if (elig.state) items.push(`${t("sdEligStateLabel", "Residence / State")}: ${elig.state}`);
    if (elig.gender && elig.gender !== "Any") {
      const genderList = Array.isArray(elig.gender) ? elig.gender : [elig.gender];
      const formattedGenders = genderList
        .map((g) => (utils ? utils.translateGender(g) : g))
        .join(", ");
      items.push(`${t("sdEligGenderLabel", "Gender")}: ${formattedGenders}`);
    }
    if (elig.minAge !== null && elig.minAge !== undefined) {
      items.push(`${t("sdEligMinAgeLabel", "Minimum Age")}: ${elig.minAge} ${t("sdYearsUnit", "years")}`);
    }
    if (elig.maxAge !== null && elig.maxAge !== undefined) {
      items.push(`${t("sdEligMaxAgeLabel", "Maximum Age")}: ${elig.maxAge} ${t("sdYearsUnit", "years")}`);
    }
    if (elig.maxAnnualIncome !== null && elig.maxAnnualIncome !== undefined) {
      items.push(
        `${t("sdEligMaxIncomeLabel", "Maximum Annual Family Income")}: ${t("sdRupeesPrefix", "Rs.")} ${Number(
          elig.maxAnnualIncome
        ).toLocaleString("en-IN")}`
      );
    }
    if (Array.isArray(elig.educationLevels) && elig.educationLevels.length > 0) {
      const eduList = elig.educationLevels
        .map((lvl) => (utils ? utils.translateEduLevel(lvl) : lvl))
        .join(", ");
      items.push(`${t("sdEligEduLabel", "Education Levels")}: ${eduList}`);
    }
    if (elig.minDisabilityPercentage !== null && elig.minDisabilityPercentage !== undefined) {
      items.push(`${t("sdEligMinDisLabel", "Minimum Disability Percentage")}: ${elig.minDisabilityPercentage}%`);
    }
    if (Array.isArray(elig.socialCategories) && elig.socialCategories.length > 0) {
      const socialList = elig.socialCategories
        .map((c) => (utils ? utils.translateSocialCategory(c) : c.toUpperCase()))
        .join(", ");
      items.push(`${t("sdEligSocialLabel", "Eligible Social Categories")}: ${socialList}`);
    }
    if (Array.isArray(elig.karnatakaCasteCategories) && elig.karnatakaCasteCategories.length > 0) {
      const casteList = elig.karnatakaCasteCategories
        .map((c) => (utils ? utils.translateKarnatakaCaste(c) : c.toUpperCase().replace("CAT_1", "Category I")))
        .join(", ");
      items.push(`${t("sdEligCasteLabel", "Karnataka Caste Categories")}: ${casteList}`);
    }
    if (Array.isArray(elig.eligibilityNotes)) {
      elig.eligibilityNotes.forEach((n) => { if (n) items.push(n); });
    }
    if (Array.isArray(elig.otherConditions)) {
      elig.otherConditions.forEach((c) => { if (c) items.push(c); });
    } else if (elig.otherConditions) {
      items.push(elig.otherConditions);
    }

    if (items.length === 0) {
      items.push(t("sdEligEmptyFallback", "Refer to official scheme guidelines on the government portal."));
    }

    return items;
  }

  async function fetchSchemeDetails() {
    const id = getSchemeIdFromUrl();
    isLoading = true;
    notFoundError = false;
    loadErrorMsg = "";
    render();

    if (!id) {
      isLoading = false;
      notFoundError = true;
      render();
      return;
    }

    const apiBase = window.JANSETU_API_BASE_URL || "http://localhost:5000";

    try {
      const res = await fetch(`${apiBase}/api/schemes/${encodeURIComponent(id)}`);
      if (res.status === 404) {
        notFoundError = true;
        currentScheme = null;
      } else if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 503 || body.code === "DB_UNAVAILABLE") {
          loadErrorKey = "dbUnavailableError";
        } else {
          loadErrorKey = "schemesLoadError";
        }
        throw new Error(body.message || "Failed to fetch scheme details.");
      } else {
        const data = await res.json();
        currentScheme = data.scheme || null;
        if (!currentScheme) notFoundError = true;
      }
    } catch (err) {
      if (!loadErrorKey) loadErrorKey = "schemesLoadError";
      loadErrorMsg = err && err.message ? err.message : t("schemesLoadError", "Unable to fetch scheme details.");
    } finally {
      isLoading = false;
      render();
    }
  }

  function render() {
    if (isLoading) {
      rootEl.innerHTML = `
        <article class="sd-card">
          <p style="margin:0;color:var(--color-muted);font-weight:600;">${escapeHtml(
            t("sdLoading", "Loading verified scheme details...")
          )}</p>
        </article>
      `;
      return;
    }

    if (notFoundError || !currentScheme) {
      const displayErr = loadErrorKey
        ? t(loadErrorKey, loadErrorMsg)
        : loadErrorMsg || t("sdLiveNotFoundDesc", "The requested scheme could not be found or is inactive.");
      rootEl.innerHTML = `
        <article class="sd-card">
          <h1 style="margin-top:0;">${escapeHtml(t("sdLiveNotFoundTitle", "Scheme Not Found"))}</h1>
          <p style="color:var(--color-muted);">${escapeHtml(displayErr)}</p>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
            <a href="dashboard.html" class="btn btn-primary btn-sm">${escapeHtml(
              t("sdBackDashboard", "Back to Dashboard")
            )}</a>
            <a href="../index.html#schemes" class="btn btn-outline btn-sm">${escapeHtml(
              t("navSchemes", "Schemes")
            )}</a>
          </div>
        </article>
      `;
      return;
    }

    const localizedScheme = window.JANSETU_I18N_UTILS
      ? window.JANSETU_I18N_UTILS.localizeScheme(currentScheme)
      : currentScheme;
    const scheme = localizedScheme;

    const categories =
      Array.isArray(scheme.categories) && scheme.categories.length > 0
        ? scheme.categories
        : [scheme.category];

    const eligibilityBullets = buildEligibilityBullets(scheme.eligibility);
    const documents = Array.isArray(scheme.requiredDocuments) ? scheme.requiredDocuments : [];
    const procedureSteps = Array.isArray(scheme.applicationProcedure)
      ? scheme.applicationProcedure
      : [];
    const applyUrl = getValidHttpUrl(scheme.officialApplyUrl);
    const infoUrl = getValidHttpUrl(scheme.officialInfoUrl);
    const sourceUrl = getValidHttpUrl(scheme.sourceUrl);

    rootEl.innerHTML = `
      <article class="sd-card">
        <div class="sd-top-badges">
          ${
            scheme.verificationStatus === "verified"
              ? `<span class="badge badge-official">${escapeHtml(t("verifiedBadge", "Verified"))}</span>`
              : `<span class="badge badge-sample">${escapeHtml(scheme.verificationStatus || "Pending")}</span>`
          }
          ${
            scheme.governmentType
              ? `<span class="category-chip">${escapeHtml(
                  window.JANSETU_I18N_UTILS
                    ? window.JANSETU_I18N_UTILS.translateGovType(scheme.governmentType)
                    : scheme.governmentType
                )}</span>`
              : ""
          }
          ${categories
            .map((cat) => `<span class="category-chip">${escapeHtml(getCategoryLabel(cat))}</span>`)
            .join("")}
        </div>

        <h1 class="sd-title">${escapeHtml(scheme.name)}</h1>
        <p class="sd-dept">${escapeHtml(scheme.department || scheme.sourceName || t("deptFallback", "Government Portal"))}</p>
        <p class="sd-summary">${escapeHtml(scheme.description || "")}</p>

        <div class="sd-meta-strip">
          <div class="sd-meta-box">
            <strong>${escapeHtml(t("appModeLabel", "Application Mode"))}</strong>
            <span>${escapeHtml(
              window.JANSETU_I18N_UTILS && scheme.applicationMode
                ? window.JANSETU_I18N_UTILS.translateAppMode(scheme.applicationMode)
                : scheme.applicationMode || t("sdUnknownStatus", "Dates Not Confirmed")
            )}</span>
          </div>
          <div class="sd-meta-box">
            <strong>${escapeHtml(t("appStatusLabel", "Application Window"))}</strong>
            <span>${escapeHtml(
              scheme.applicationStatus === "ongoing"
                ? t("appStatusOngoing", "Ongoing / Active")
                : scheme.applicationStatus === "open"
                  ? t("appStatusOpen", "Currently Open")
                  : scheme.applicationStatus === "closed"
                    ? t("appStatusClosed", "Closed")
                    : t("appStatusNotConfirmed", "Dates Not Confirmed")
            )}</span>
          </div>
          <div class="sd-meta-box">
            <strong>${escapeHtml(t("sdDeadlineLabel", "Application Deadline"))}</strong>
            <span>${escapeHtml(formatDeadline(scheme.applicationDeadline))}</span>
          </div>
          <div class="sd-meta-box">
            <strong>${escapeHtml(t("sdSourceLabel", "Official Source"))}</strong>
            <span>${escapeHtml(scheme.sourceName || t("deptFallback", "Government Portal"))}</span>
          </div>
        </div>

        <div class="sd-section-grid">
          <section class="sd-subcard">
            <h3>${escapeHtml(t("sdLiveEligibilityTitle", "Eligibility Conditions"))}</h3>
            <ul class="sd-list">
              ${eligibilityBullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </section>

          <section class="sd-subcard">
            <h3>${escapeHtml(t("sdLiveBenefitsTitle", "Benefits"))}</h3>
            <p style="margin:0;color:var(--color-text);line-height:1.6;">${escapeHtml(
              scheme.benefits || t("sdBenefitsFallback", "Refer to official scheme portal for benefit breakdown.")
            )}</p>
          </section>

          <section class="sd-subcard">
            <h3>${escapeHtml(t("sdLiveDocsTitle", "Required Documents"))}</h3>
            <ul class="sd-list">
              ${
                documents.length > 0
                  ? documents.map((doc) => `<li>${escapeHtml(doc)}</li>`).join("")
                  : `<li>${escapeHtml(t("sdDocsFallback", "See official government portal for document requirements."))}</li>`
              }
            </ul>
          </section>

          <section class="sd-subcard">
            <h3>${escapeHtml(t("sdLiveProcedureTitle", "Application Procedure"))}</h3>
            <ol class="sd-list">
              ${
                procedureSteps.length > 0
                  ? procedureSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")
                  : `<li>${escapeHtml(t("sdProcFallback", "Apply online through the official government portal below."))}</li>`
              }
            </ol>
          </section>
        </div>

        <section class="sd-official-box">
          <div>
            <strong>${escapeHtml(t("sdSourceLabel", "Official Application & Information Links"))}:</strong>
            ${
              applyUrl
                ? `<p style="margin:0.25rem 0 0;color:var(--color-muted);font-size:0.9rem;">${escapeHtml(applyUrl)}</p>`
                : String(scheme.applicationMode || "").trim().toLowerCase() === "offline"
                  ? `<p id="offlineApplyNotice" style="margin:0.3rem 0 0;color:var(--navy-900);font-size:0.95rem;">
                      <strong>${escapeHtml(t("applyOfflineHeading", "Application must be submitted offline"))}</strong>
                    </p>
                    <p style="margin:0.25rem 0 0;color:var(--color-muted);font-size:0.88rem;">
                      <strong>${escapeHtml(t("modalDeptLabel", "Department"))}:</strong> ${escapeHtml(
                        scheme.department || scheme.sourceName || t("deptFallback", "Government Portal")
                      )}
                    </p>
                    <p style="margin:0.25rem 0 0;color:var(--color-muted);font-size:0.88rem;">
                      ${escapeHtml(
                        t(
                          "applyOfflineGuidance",
                          "Follow the verified application procedure above and submit at the relevant government department, district office, bank, Anganwadi centre, or authorised centre listed."
                        )
                      )}
                    </p>`
                  : `<p id="unverifiedOnlineNotice" style="margin:0.3rem 0 0;color:var(--navy-900);font-size:0.95rem;">
                      <strong>${escapeHtml(t("applyOnlineUnverifiedHeading", "Online application link requires verification"))}</strong>
                    </p>
                    <p style="margin:0.25rem 0 0;color:var(--color-muted);font-size:0.88rem;">
                      <strong>${escapeHtml(t("modalDeptLabel", "Department"))}:</strong> ${escapeHtml(
                        scheme.department || scheme.sourceName || t("deptFallback", "Government Portal")
                      )}
                    </p>
                    <p style="margin:0.25rem 0 0;color:var(--color-muted);font-size:0.88rem;">
                      ${escapeHtml(
                        t(
                          "applyOnlineUnverifiedGuidance",
                          "This scheme supports portal or assisted submission (such as Seva Sindhu / Grama One / NadaKacheri / Registered Organization), but no direct scheme-specific URL is verified yet. Follow the department details and Application Procedure above."
                        )
                      )}
                    </p>`
            }
            ${
              infoUrl
                ? `<p style="margin:0.35rem 0 0;font-size:0.85rem;"><strong>${escapeHtml(
                    t("officialInfoLabel", "Official Info URL")
                  )}:</strong> <a href="${escapeHtml(infoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                    infoUrl
                  )}</a></p>`
                : ""
            }
            ${
              sourceUrl && sourceUrl !== infoUrl
                ? `<p style="margin:0.25rem 0 0;font-size:0.85rem;"><strong>${escapeHtml(
                    t("officialSourceLabel", "Verification Source")
                  )}:</strong> <a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                    sourceUrl
                  )}</a></p>`
                : ""
            }
          </div>
          ${
            applyUrl
              ? `<a id="applyOfficialPortalBtn" href="${escapeHtml(
                  applyUrl
                )}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                  ${escapeHtml(t("applyOfficialPortal", "Apply on Official Portal"))}
                </a>`
              : ""
          }
        </section>

        <div class="dash-disclaimer-note" style="margin-top:1.1rem;">
          ${escapeHtml(
            t(
              "sdLiveDisclaimer",
              "Disclaimer: JANSETU is an informational discovery platform and never guarantees government approval."
            )
          )}
        </div>
      </article>
    `;
  }

  window.addEventListener("jansetu:languageChanged", render);
  fetchSchemeDetails();
})();
