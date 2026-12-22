(function () {
  const STORAGE_LANG_KEY = "jansetu_lang";
  let currentLang = localStorage.getItem(STORAGE_LANG_KEY) === "kn" ? "kn" : "en";
  let highlightedCategory = null;
  let liveSchemes = [];
  let schemesLoading = true;
  let schemesError = "";
  let schemesErrorKey = "";

  const FEATURED_CATEGORY_SLOTS = [
    {
      apiCategory: "students",
      uiCategory: "students",
      preferredSchemeId: "KAR-STU-SSP-POSTMATRIC"
    },
    {
      apiCategory: "women",
      uiCategory: "women",
      preferredSchemeId: "KAR-WOM-GRUHALAKSHMI"
    },
    {
      apiCategory: "personsWithDisabilities",
      uiCategory: "pwd",
      preferredSchemeId: "CEN-PWD-UDID"
    },
    {
      apiCategory: "seniorCitizens",
      uiCategory: "senior_citizens",
      preferredSchemeId: "CEN-SEN-VAYA-VANDANA"
    }
  ];

  const CATEGORY_TO_UI = {
    students: "students",
    women: "women",
    personsWithDisabilities: "pwd",
    pwd: "pwd",
    seniorCitizens: "senior_citizens",
    senior_citizens: "senior_citizens"
  };

  const CATEGORY_LABELS = {
    en: {
      students: "Students",
      women: "Women",
      pwd: "Persons with Disabilities",
      senior_citizens: "Senior Citizens"
    },
    kn: {
      students: "ವಿದ್ಯಾರ್ಥಿಗಳು",
      women: "ಮಹಿಳೆಯರು",
      pwd: "ವಿಕಲಚೇತನರು",
      senior_citizens: "ಹಿರಿಯ ನಾಗರಿಕರು"
    }
  };

  function uiText(key, vars) {
    if (window.JANSETU_I18N_UTILS) {
      return window.JANSETU_I18N_UTILS.t(key, key, vars);
    }
    const dict = JANSETU_I18N[currentLang] || JANSETU_I18N.en;
    let val = dict[key] || JANSETU_I18N.en[key] || key;
    if (vars && typeof vars === "object" && typeof val === "string") {
      Object.keys(vars).forEach((k) => {
        val = val.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
      });
    }
    return val;
  }

  function normalizeCategoryKey(cat) {
    return CATEGORY_TO_UI[cat] || cat || "students";
  }

  function schemeMatchesApiCategory(scheme, apiCategory) {
    if (!scheme) return false;
    if (Array.isArray(scheme.categories) && scheme.categories.length > 0) {
      if (scheme.categories.includes(apiCategory)) return true;
    }
    return scheme.category === apiCategory;
  }

  function hasVerifiedApplyUrl(scheme) {
    const raw = String((scheme && scheme.officialApplyUrl) || "").trim();
    if (!raw) return false;
    try {
      const parsed = new URL(raw);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (_) {
      return false;
    }
  }

  /**
   * Select strictly one verified, active scheme for each of the four beneficiary
   * categories without duplicating any scheme across categories.
   */
  function pickFourCategorySchemes(allSchemes) {
    const activeSchemes = Array.isArray(allSchemes)
      ? allSchemes.filter((s) => s && s.isActive !== false && s.verificationStatus === "verified")
      : [];
    const usedIds = new Set();
    const selected = [];

    FEATURED_CATEGORY_SLOTS.forEach((slot) => {
      const isUnused = (s) => {
        const key = String(s.schemeId || s._id || "");
        return Boolean(key) && !usedIds.has(key);
      };

      const preferred = activeSchemes.find(
        (s) => s.schemeId === slot.preferredSchemeId && isUnused(s)
      );
      const primaryVerifiedOnline = activeSchemes.find(
        (s) => s.category === slot.apiCategory && hasVerifiedApplyUrl(s) && isUnused(s)
      );
      const primaryMatch = activeSchemes.find(
        (s) => s.category === slot.apiCategory && isUnused(s)
      );
      const fallbackMatch = activeSchemes.find(
        (s) => schemeMatchesApiCategory(s, slot.apiCategory) && isUnused(s)
      );

      const chosen = preferred || primaryVerifiedOnline || primaryMatch || fallbackMatch;
      if (chosen) {
        const key = String(chosen.schemeId || chosen._id || "");
        usedIds.add(key);
        selected.push({ slot, scheme: chosen });
      }
    });

    return selected;
  }

  const langButtons = document.querySelectorAll(".lang-btn");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const categorySelectButtons = document.querySelectorAll("[data-select-category]");
  const categoryCards = document.querySelectorAll("[data-category-card]");
  const schemesGrid = document.getElementById("schemesGrid");
  const authButtons = document.querySelectorAll("[data-auth-action]");

  function t(key) {
    const dict = JANSETU_I18N[currentLang] || JANSETU_I18N.en;
    return dict[key] || JANSETU_I18N.en[key] || key;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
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

    renderSchemes();
  }

  function renderSchemes() {
    if (!schemesGrid) return;

    if (schemesLoading) {
      schemesGrid.innerHTML = `<div class="empty-state">${escapeHtml(uiText("loadingSchemes"))}</div>`;
      return;
    }

    if (schemesErrorKey || schemesError) {
      const displayErr = schemesErrorKey ? uiText(schemesErrorKey) : schemesError;
      schemesGrid.innerHTML = `<div class="empty-state">${escapeHtml(displayErr)}</div>`;
      return;
    }

    const featuredItems = pickFourCategorySchemes(liveSchemes);

    if (featuredItems.length === 0) {
      schemesGrid.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyFeaturedSchemes"))}</div>`;
      return;
    }

    schemesGrid.innerHTML = featuredItems
      .map(({ slot, scheme: rawScheme }) => {
        const scheme = window.JANSETU_I18N_UTILS
          ? window.JANSETU_I18N_UTILS.localizeScheme(rawScheme)
          : rawScheme;
        const schemeKey = scheme.schemeId || scheme._id || "";
        const uiCat = slot.uiCategory || normalizeCategoryKey(scheme.category);
        const catLabel = escapeHtml(
          (CATEGORY_LABELS[currentLang] && CATEGORY_LABELS[currentLang][uiCat]) ||
            CATEGORY_LABELS.en[uiCat] ||
            uiCat
        );
        const title = escapeHtml(scheme.name);
        const desc = escapeHtml(scheme.shortDescription || scheme.description || "");
        const promptText = escapeHtml(t("cardRegisterPrompt"));
        const highlightClass = highlightedCategory === uiCat ? " is-highlighted" : "";

        return `
          <a href="pages/register.html" class="scheme-card scheme-card-link${highlightClass}" data-scheme-id="${escapeHtml(
            schemeKey
          )}" data-category="${escapeHtml(uiCat)}">
            <div>
              <div class="scheme-meta">
                <span class="badge badge-category">${catLabel}</span>
              </div>
              <h3 class="scheme-title">${title}</h3>
              <p class="scheme-desc">${desc}</p>
            </div>
            <div class="scheme-footer">
              <span class="scheme-card-cta">${promptText}</span>
            </div>
          </a>
        `;
      })
      .join("");
  }

  async function loadVerifiedSchemes() {
    schemesLoading = true;
    schemesError = "";
    schemesErrorKey = "";
    renderSchemes();

    const apiBase = window.JANSETU_API_BASE_URL || "http://localhost:5000";
    try {
      const res = await fetch(apiBase + "/api/schemes");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 503 || data.code === "DB_UNAVAILABLE") {
          schemesErrorKey = "dbUnavailableError";
        } else {
          schemesErrorKey = "schemesLoadError";
        }
        throw new Error(uiText(schemesErrorKey));
      }
      liveSchemes = Array.isArray(data.schemes) ? data.schemes : [];
    } catch (err) {
      if (!schemesErrorKey) schemesErrorKey = "schemesLoadError";
      schemesError = err && err.message ? err.message : uiText(schemesErrorKey);
      liveSchemes = [];
    } finally {
      schemesLoading = false;
      renderSchemes();
    }
  }

  function focusCategoryScheme(category, shouldScroll) {
    highlightedCategory = category || null;

    categoryCards.forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.categoryCard === highlightedCategory);
    });

    renderSchemes();

    if (shouldScroll) {
      const schemesSection = document.getElementById("schemes");
      if (schemesSection) {
        schemesSection.scrollIntoView({ behavior: "smooth" });
      }
    }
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

  categorySelectButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      focusCategoryScheme(btn.dataset.selectCategory, true);
    });
  });

  authButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-auth-action");
      const routeMap = {
        login: "pages/login.html",
        register: "pages/register.html"
      };
      if (routeMap[action]) {
        window.location.href = routeMap[action];
      }
    });
  });

  const heroSlides = document.querySelectorAll(".hero-bg-slide");
  const heroDots = document.querySelectorAll(".hero-dot");
  let activeSlideIndex = 0;
  let slideTimer = null;

  function showHeroSlide(index) {
    if (!heroSlides.length) return;
    activeSlideIndex = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === activeSlideIndex);
    });

    heroDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === activeSlideIndex);
    });
  }

  function startHeroSlideshow() {
    if (heroSlides.length <= 1) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = setInterval(() => {
      showHeroSlide(activeSlideIndex + 1);
    }, 4500);
  }

  heroDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.getAttribute("data-slide-index"));
      if (!Number.isNaN(idx)) {
        showHeroSlide(idx);
        startHeroSlideshow();
      }
    });
  });

  // Initial Render
  applyLanguage(currentLang);
  startHeroSlideshow();
  loadVerifiedSchemes();
})();
