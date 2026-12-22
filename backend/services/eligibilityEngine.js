/**
 * JANSETU Deterministic Rule-Based Eligibility Engine
 * ----------------------------------------------------
 * Evaluates a citizen's MongoDB Profile against Scheme rules.
 * Never uses AI predictions and never guarantees government approval.
 *
 * Outputs ONLY one of two eligible statuses:
 * - "Potential Match": All known mandatory eligibility conditions are satisfied.
 * - "Needs Verification": Required information is missing or manual verification is needed.
 *
 * Any scheme where the citizen fails a mandatory eligibility condition is excluded (returns null).
 */

function calculateAgeFromDob(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = dateOfBirth instanceof Date ? dateOfBirth : new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

function getSchemeCategories(scheme) {
  const list = [];
  if (Array.isArray(scheme.categories) && scheme.categories.length > 0) {
    scheme.categories.forEach((c) => {
      if (c && !list.includes(c)) list.push(c);
    });
  }
  if (scheme.category && !list.includes(scheme.category)) {
    list.unshift(scheme.category);
  }
  return list;
}

/**
 * Evaluates a single scheme against a citizen profile.
 * Returns null when any mandatory eligibility condition fails (ineligible schemes are excluded).
 *
 * @param {object | null} profile
 * @param {object} scheme
 * @returns {{
 *   status: "Potential Match" | "Needs Verification",
 *   reasons: string[],
 *   matchedRules: string[],
 *   verificationNeeded: string[],
 *   disclaimer: string
 * } | null}
 */
function evaluateEligibility(profile, scheme) {
  const matchedRules = [];
  const failedRules = [];
  const verificationNeeded = [];

  const disclaimer =
    "Informational rule-based screening only. JANSETU never guarantees government approval.";

  if (!profile || !profile.category) {
    return {
      status: "Needs Verification",
      reasons: ["Complete your citizen profile to evaluate eligibility against scheme rules."],
      matchedRules,
      verificationNeeded: ["Citizen profile is incomplete or not created yet."],
      disclaimer
    };
  }

  // 1. Mandatory beneficiary category check (supports multi-category schemes)
  const schemeCategories = getSchemeCategories(scheme);
  if (!schemeCategories.includes(profile.category)) {
    return null;
  }
  matchedRules.push(`Matches beneficiary category (${profile.category}).`);

  const rules = (scheme && scheme.eligibility) || {};
  const student = profile.studentDetails || {};
  const women = profile.womenDetails || {};
  const disability = profile.disabilityDetails || {};
  const senior = profile.seniorCitizenDetails || {};

  // Resolve social/caste tier overrides when applicable (e.g. Vidyasiri Cat-1 vs 2A/3A/3B, Udyogini SC/ST)
  let effectiveMaxIncome = rules.maxAnnualIncome;
  let effectiveMinMarks = rules.minMarksPercentage;
  let pendingTierIncomeCheck = false;
  let pendingTierMarksCheck = false;

  if (Array.isArray(rules.categoryTierRules) && rules.categoryTierRules.length > 0) {
    const matchedTier = rules.categoryTierRules.find((tier) => {
      const socialHit =
        Array.isArray(tier.socialCategories) &&
        profile.socialCategory &&
        tier.socialCategories.includes(profile.socialCategory);
      const casteHit =
        Array.isArray(tier.karnatakaCasteCategories) &&
        profile.karnatakaCasteCategory &&
        tier.karnatakaCasteCategories.includes(profile.karnatakaCasteCategory);
      return socialHit || casteHit;
    });

    if (matchedTier) {
      if (typeof matchedTier.maxAnnualIncome === "number") {
        effectiveMaxIncome = matchedTier.maxAnnualIncome;
      }
      if (typeof matchedTier.minMarksPercentage === "number") {
        effectiveMinMarks = matchedTier.minMarksPercentage;
      }
    } else if (!profile.socialCategory && !profile.karnatakaCasteCategory) {
      // Missing social/caste category on a tiered scheme cannot assume higher/lower tier safely
      const tierIncomes = rules.categoryTierRules
        .map((t) => t.maxAnnualIncome)
        .filter((v) => typeof v === "number");
      if (
        tierIncomes.length > 0 &&
        typeof profile.annualFamilyIncome === "number" &&
        profile.annualFamilyIncome <= Math.max(...tierIncomes) &&
        (typeof effectiveMaxIncome !== "number" || profile.annualFamilyIncome > effectiveMaxIncome)
      ) {
        pendingTierIncomeCheck = true;
      }

      const tierMarks = rules.categoryTierRules
        .map((t) => t.minMarksPercentage)
        .filter((v) => typeof v === "number");
      if (
        tierMarks.length > 0 &&
        typeof student.marksPercentage === "number" &&
        student.marksPercentage < Math.max(...tierMarks)
      ) {
        pendingTierMarksCheck = true;
      }
    }
  }

  // 2. Age check (prefers DOB-calculated age; falls back to seniorCitizenDetails.age)
  const computedAge =
    calculateAgeFromDob(profile.dateOfBirth) ??
    (typeof senior.age === "number" ? senior.age : null);

  if (typeof rules.minAge === "number" || typeof rules.maxAge === "number") {
    if (computedAge === null) {
      verificationNeeded.push("Date of birth / age is missing to verify age limits.");
    } else {
      if (typeof rules.minAge === "number" && computedAge < rules.minAge) {
        failedRules.push(`Age ${computedAge} is below minimum required age ${rules.minAge}.`);
      } else if (typeof rules.maxAge === "number" && computedAge > rules.maxAge) {
        failedRules.push(`Age ${computedAge} exceeds maximum age limit ${rules.maxAge}.`);
      } else {
        matchedRules.push(`Age (${computedAge}) satisfies scheme age criteria.`);
      }
    }
  }

  // 3. Gender check
  if (Array.isArray(rules.gender) && rules.gender.length > 0) {
    if (!profile.gender) {
      verificationNeeded.push("Gender is missing in your profile.");
    } else if (!rules.gender.includes(String(profile.gender).toLowerCase())) {
      failedRules.push(`Scheme is restricted to gender: ${rules.gender.join(", ")}.`);
    } else {
      matchedRules.push(`Gender (${profile.gender}) satisfies scheme requirement.`);
    }
  }

  // 4. Annual family income check (uses caste/social tier override when present)
  if (pendingTierIncomeCheck) {
    verificationNeeded.push(
      "Social / caste category is missing to confirm applicable category income ceiling."
    );
  } else if (typeof effectiveMaxIncome === "number") {
    if (typeof profile.annualFamilyIncome !== "number") {
      verificationNeeded.push("Annual family income is missing to verify income ceiling.");
    } else if (profile.annualFamilyIncome > effectiveMaxIncome) {
      failedRules.push(
        `Annual family income (Rs. ${profile.annualFamilyIncome}) exceeds limit of Rs. ${effectiveMaxIncome}.`
      );
    } else {
      matchedRules.push(
        `Annual family income (Rs. ${profile.annualFamilyIncome}) is within Rs. ${effectiveMaxIncome}.`
      );
    }
  }

  // 4b. Social Category & Karnataka Caste Category checks
  const hasSocialRule = Array.isArray(rules.socialCategories) && rules.socialCategories.length > 0;
  const hasCasteRule =
    Array.isArray(rules.karnatakaCasteCategories) && rules.karnatakaCasteCategories.length > 0;

  if (hasSocialRule || hasCasteRule) {
    const userSocial = profile.socialCategory || "";
    const userCaste = profile.karnatakaCasteCategory || "";

    if (!userSocial && !userCaste) {
      verificationNeeded.push(
        "Social category and Karnataka caste category are missing to verify scheme eligibility."
      );
    } else if (hasCasteRule && !hasSocialRule && userSocial === "obc" && (!userCaste || userCaste === "not_applicable")) {
      verificationNeeded.push(
        "Karnataka caste category (Category I / 2A / 2B / 3A / 3B) is missing to verify community eligibility."
      );
    } else {
      const socialMatches = hasSocialRule && Boolean(userSocial) && rules.socialCategories.includes(userSocial);
      const casteMatches =
        hasCasteRule && Boolean(userCaste) && rules.karnatakaCasteCategories.includes(userCaste);

      if (socialMatches || casteMatches) {
        const label = casteMatches ? `Karnataka caste category (${userCaste})` : `Social category (${userSocial})`;
        matchedRules.push(`${label} satisfies scheme community criteria.`);
      } else if (
        (hasSocialRule && !userSocial && (!userCaste || userCaste === "not_applicable")) ||
        (hasCasteRule && !userCaste && userSocial === "obc")
      ) {
        verificationNeeded.push("Social / Karnataka caste category requires confirmation.");
      } else {
        failedRules.push(
          `Social category (${userSocial || "unspecified"}) / caste category (${userCaste || "unspecified"}) does not meet scheme community criteria.`
        );
      }
    }
  }

  if (rules.requiresCasteCertificate === true) {
    if (!profile.casteCertificateStatus) {
      verificationNeeded.push("Caste / category certificate status is missing.");
    } else if (
      profile.casteCertificateStatus === "pending" ||
      profile.casteCertificateStatus === "not_available"
    ) {
      verificationNeeded.push(
        `Caste / category certificate status is "${profile.casteCertificateStatus}" and must be available/verified.`
      );
    } else {
      matchedRules.push("Valid caste / category certificate status indicated.");
    }
  }

  // 5. District & Karnataka residency check
  if (Array.isArray(rules.districts) && rules.districts.length > 0) {
    if (!profile.district) {
      verificationNeeded.push("District is missing in your profile.");
    } else if (!rules.districts.includes(profile.district)) {
      failedRules.push(`Scheme is limited to districts: ${rules.districts.join(", ")}.`);
    } else {
      matchedRules.push(`District (${profile.district}) is eligible.`);
    }
  } else if (rules.karnatakaResidencyRequired === true) {
    if (!profile.district) {
      verificationNeeded.push("Karnataka district is missing to confirm state residency.");
    } else {
      matchedRules.push(`Karnataka district (${profile.district}) is recorded.`);
    }
  }

  // 6. Student-specific checks (exclude student-only education schemes from non-student profiles without education details)
  if (Array.isArray(rules.educationLevels) && rules.educationLevels.length > 0) {
    if (profile.category !== "students" && !student.educationLevel) {
      failedRules.push(
        "Scheme requires active student enrollment (education level), which does not apply to your selected category."
      );
    } else if (!student.educationLevel) {
      verificationNeeded.push("Education level is missing to verify course eligibility.");
    } else if (!rules.educationLevels.includes(student.educationLevel)) {
      failedRules.push(
        `Education level "${student.educationLevel}" is not covered (requires: ${rules.educationLevels.join(", ")}).`
      );
    } else {
      matchedRules.push(`Education level (${student.educationLevel}) matches.`);
    }
  }

  if (rules.requiresCompletedEducation === true) {
    if (profile.category === "students" && ["1", "2", "3", "4"].includes(String(student.yearOfStudy || ""))) {
      failedRules.push(
        `Scheme requires completed graduation/diploma (currently recorded as ongoing Year ${student.yearOfStudy} student).`
      );
    } else if (!student.yearOfStudy) {
      verificationNeeded.push("Graduation / year of study status is missing to verify completed-education condition.");
    } else {
      matchedRules.push("Final-year / post-course completion condition eligible for verification.");
    }
  }

  if (Array.isArray(rules.institutionTypes) && rules.institutionTypes.length > 0) {
    if (!student.institutionType) {
      verificationNeeded.push("Institution type is missing in Student profile.");
    } else if (!rules.institutionTypes.includes(student.institutionType)) {
      failedRules.push(`Institution type "${student.institutionType}" is not eligible.`);
    } else {
      matchedRules.push(`Institution type (${student.institutionType}) matches.`);
    }
  }

  if (pendingTierMarksCheck) {
    verificationNeeded.push(
      "Social / Karnataka caste category is missing to confirm minimum marks threshold."
    );
  } else if (typeof effectiveMinMarks === "number") {
    if (typeof student.marksPercentage !== "number") {
      verificationNeeded.push(
        `Previous exam marks percentage is missing (minimum ${effectiveMinMarks}% required).`
      );
    } else if (student.marksPercentage < effectiveMinMarks) {
      failedRules.push(
        `Previous exam marks (${student.marksPercentage}%) are below required ${effectiveMinMarks}%.`
      );
    } else {
      matchedRules.push(
        `Academic marks (${student.marksPercentage}%) meet minimum ${effectiveMinMarks}%.`
      );
    }
  }

  if (rules.requiresNonHostel === true) {
    if (typeof student.hostelResident !== "boolean") {
      verificationNeeded.push("Hostel accommodation status is missing (scheme requires non-hostel residence).");
    } else if (student.hostelResident === true) {
      failedRules.push("Scheme is only for students not residing in government/aided hostels.");
    } else {
      matchedRules.push("Non-hostel student condition is satisfied.");
    }
  }

  if (rules.excludesOtherScholarship === true) {
    if (typeof student.receivingOtherScholarship !== "boolean") {
      verificationNeeded.push("Other scholarship status is missing (must not be availing another scholarship).");
    } else if (student.receivingOtherScholarship === true) {
      failedRules.push("Applicant is already receiving another government scholarship.");
    } else {
      matchedRules.push("Not receiving another scholarship condition is satisfied.");
    }
  }

  // 7. Women-specific checks
  if (Array.isArray(rules.maritalStatuses) && rules.maritalStatuses.length > 0) {
    if (!women.maritalStatus) {
      verificationNeeded.push("Marital status is missing to verify scheme condition.");
    } else if (!rules.maritalStatuses.includes(women.maritalStatus)) {
      failedRules.push(
        `Marital status "${women.maritalStatus}" does not match required: ${rules.maritalStatuses.join(", ")}.`
      );
    } else {
      matchedRules.push(`Marital status (${women.maritalStatus}) matches.`);
    }
  }

  if (Array.isArray(rules.employmentStatuses) && rules.employmentStatuses.length > 0) {
    if (!women.employmentStatus) {
      verificationNeeded.push("Employment status is missing to verify scheme condition.");
    } else if (!rules.employmentStatuses.includes(women.employmentStatus)) {
      failedRules.push(`Employment status "${women.employmentStatus}" is not covered by this scheme.`);
    } else {
      matchedRules.push(`Employment status (${women.employmentStatus}) matches.`);
    }
  }

  if (rules.requiresHouseholdHead === true) {
    if (typeof women.isHouseholdHead !== "boolean") {
      verificationNeeded.push("Household head status is missing to verify Gruha Lakshmi eligibility.");
    } else if (women.isHouseholdHead === false) {
      failedRules.push("Applicant must be listed as the woman head of the household on the ration card.");
    } else {
      matchedRules.push("Head-of-household condition is satisfied.");
    }
  }

  // 8. Disability checks (supports both Persons with Disabilities and Student cross-category schemes)
  const requiresDisabilityRule =
    typeof rules.minDisabilityPercentage === "number" ||
    (Array.isArray(rules.disabilityTypes) && rules.disabilityTypes.length > 0) ||
    rules.requiresDisabilityCertificate === true;

  const effectiveDisabilityPercentage =
    typeof disability.disabilityPercentage === "number"
      ? disability.disabilityPercentage
      : student.hasDisability === true && typeof student.disabilityPercentage === "number"
        ? student.disabilityPercentage
        : undefined;

  const effectiveCertificateStatus =
    disability.certificateStatus ||
    (student.hasDisability === true ? student.certificateStatus : undefined);

  if (requiresDisabilityRule && profile.category === "students" && student.hasDisability !== true) {
    failedRules.push(
      "Scheme requires benchmark disability criteria, which is not declared in your student profile."
    );
  } else {
    if (typeof rules.minDisabilityPercentage === "number") {
      if (typeof effectiveDisabilityPercentage !== "number") {
        verificationNeeded.push(
          `Disability percentage is missing (minimum ${rules.minDisabilityPercentage}% required).`
        );
      } else if (effectiveDisabilityPercentage < rules.minDisabilityPercentage) {
        failedRules.push(
          `Disability percentage (${effectiveDisabilityPercentage}%) is below required ${rules.minDisabilityPercentage}%.`
        );
      } else {
        matchedRules.push(
          `Disability percentage (${effectiveDisabilityPercentage}%) meets ${rules.minDisabilityPercentage}%+ threshold.`
        );
      }
    }

    if (Array.isArray(rules.disabilityTypes) && rules.disabilityTypes.length > 0) {
      if (!disability.disabilityType) {
        verificationNeeded.push("Disability category/type is missing.");
      } else if (!rules.disabilityTypes.includes(disability.disabilityType)) {
        failedRules.push(
          `Disability type "${disability.disabilityType}" does not match eligible types (${rules.disabilityTypes.join(", ")}).`
        );
      } else {
        matchedRules.push(`Disability type (${disability.disabilityType}) is eligible.`);
      }
    }

    if (rules.requiresDisabilityCertificate === true) {
      if (!effectiveCertificateStatus) {
        verificationNeeded.push("UDID / Disability Certificate status is missing.");
      } else if (effectiveCertificateStatus === "pending" || effectiveCertificateStatus === "none") {
        verificationNeeded.push(
          `UDID / Disability Certificate status is "${effectiveCertificateStatus}" and must be verified/issued.`
        );
      } else {
        matchedRules.push("Valid disability certificate / UDID status indicated.");
      }
    }
  }

  // 9. Senior Citizen & BPL checks (supports Women, PwD, and Senior Citizens)
  if (rules.excludesExistingPension === true) {
    if (!senior.pensionStatus) {
      verificationNeeded.push("Current pension status is missing to verify non-recipient condition.");
    } else if (senior.pensionStatus === "state_pension" || senior.pensionStatus === "employer_pension") {
      failedRules.push("Scheme excludes applicants already receiving another government or employer pension.");
    } else if (senior.pensionStatus === "pending") {
      verificationNeeded.push("Pending pension application requires official confirmation.");
    } else {
      matchedRules.push("Not receiving another pension.");
    }
  }

  const effectiveBplStatus =
    typeof women.bplCardHolder === "boolean"
      ? women.bplCardHolder
      : typeof disability.bplCardHolder === "boolean"
        ? disability.bplCardHolder
        : typeof senior.bplCardHolder === "boolean"
          ? senior.bplCardHolder
          : undefined;

  if (rules.requiresBplCard === true) {
    if (typeof effectiveBplStatus !== "boolean") {
      verificationNeeded.push("BPL ration card status is not recorded in your profile and requires verification.");
    } else if (effectiveBplStatus === false) {
      failedRules.push("Scheme requires a Below Poverty Line (BPL) ration card.");
    } else {
      matchedRules.push("BPL card requirement satisfied.");
    }
  }

  // Exclude scheme immediately if any mandatory eligibility condition fails
  if (failedRules.length > 0) {
    return null;
  }

  // 10. Additional documentary / external conditions
  if (Array.isArray(rules.otherConditions) && rules.otherConditions.length > 0) {
    rules.otherConditions.forEach((cond) => {
      if (cond) verificationNeeded.push(cond);
    });
  }

  if (verificationNeeded.length > 0) {
    return {
      status: "Needs Verification",
      reasons: [...matchedRules, ...verificationNeeded],
      matchedRules,
      verificationNeeded,
      disclaimer
    };
  }

  return {
    status: "Potential Match",
    reasons: matchedRules.length > 0 ? matchedRules : ["All mandatory scheme eligibility conditions matched."],
    matchedRules,
    verificationNeeded,
    disclaimer
  };
}

/**
 * Evaluates verified schemes for a profile, excludes ineligible schemes,
 * and orders Potential Match -> Needs Verification.
 */
function evaluateSchemesForProfile(profile, schemes) {
  const rank = {
    "Potential Match": 1,
    "Needs Verification": 2
  };

  return (schemes || [])
    .map((scheme) => {
      const eligibilityResult = evaluateEligibility(profile, scheme);
      if (!eligibilityResult) return null;
      if (
        eligibilityResult.status !== "Potential Match" &&
        eligibilityResult.status !== "Needs Verification"
      ) {
        return null;
      }
      return { scheme, eligibilityResult };
    })
    .filter(Boolean)
    .sort((a, b) => rank[a.eligibilityResult.status] - rank[b.eligibilityResult.status]);
}

module.exports = {
  calculateAgeFromDob,
  evaluateEligibility,
  evaluateSchemesForProfile
};
