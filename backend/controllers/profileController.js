const User = require("../models/User");
const Profile = require("../models/Profile");

const CATEGORY_MAP = {
  students: "students",
  women: "women",
  pwd: "personsWithDisabilities",
  personsWithDisabilities: "personsWithDisabilities",
  senior_citizens: "seniorCitizens",
  seniorCitizens: "seniorCitizens"
};

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (value === "yes" || value === "true") return true;
  if (value === "no" || value === "false") return false;
  return undefined;
}

function toOptionalNumber(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? undefined : num;
}

function normalizeCategory(rawCategory) {
  if (!rawCategory || typeof rawCategory !== "string") return "";
  return CATEGORY_MAP[rawCategory.trim()] || rawCategory.trim();
}

/**
 * Builds a clean, schema-aligned Profile payload from req.body.
 * Never accepts userId or role from the client.
 */
function buildSanitizedProfileData(body = {}) {
  const category = normalizeCategory(body.category || body.beneficiaryCategory);

  const sanitized = {
    fullName: typeof body.fullName === "string" ? body.fullName.trim() : "",
    dateOfBirth: body.dateOfBirth || body.dob,
    gender: typeof body.gender === "string" ? body.gender.trim().toLowerCase() : "",
    district: typeof body.district === "string" ? body.district.trim() : "",
    annualFamilyIncome: toOptionalNumber(
      body.annualFamilyIncome !== undefined ? body.annualFamilyIncome : body.annualIncome
    ),
    mobileNumber: typeof body.mobileNumber === "string" ? body.mobileNumber.trim() : "",
    category,
    socialCategory:
      typeof body.socialCategory === "string" && body.socialCategory.trim()
        ? body.socialCategory.trim().toLowerCase()
        : undefined,
    karnatakaCasteCategory:
      typeof body.karnatakaCasteCategory === "string" && body.karnatakaCasteCategory.trim()
        ? body.karnatakaCasteCategory.trim().toLowerCase()
        : undefined,
    casteCertificateStatus:
      typeof body.casteCertificateStatus === "string" && body.casteCertificateStatus.trim()
        ? body.casteCertificateStatus.trim().toLowerCase()
        : undefined
  };

  const legacyDetails =
    body.categoryDetails && typeof body.categoryDetails === "object" ? body.categoryDetails : {};

  if (category === "students") {
    const src =
      body.studentDetails && typeof body.studentDetails === "object"
        ? body.studentDetails
        : legacyDetails;
    const hasDisability = toBoolean(src.hasDisability);
    sanitized.studentDetails = {
      educationLevel: src.educationLevel,
      institutionType: src.institutionType,
      course: src.course,
      yearOfStudy: src.yearOfStudy,
      hostelResident: toBoolean(src.hostelResident),
      receivingOtherScholarship: toBoolean(src.receivingOtherScholarship),
      marksPercentage: toOptionalNumber(
        src.marksPercentage !== undefined ? src.marksPercentage : src.previousMarks
      ),
      hasDisability,
      disabilityPercentage:
        hasDisability === true ? toOptionalNumber(src.disabilityPercentage) : undefined,
      certificateStatus: hasDisability === true ? src.certificateStatus : undefined
    };
  } else if (category === "women") {
    const src =
      body.womenDetails && typeof body.womenDetails === "object"
        ? body.womenDetails
        : legacyDetails;
    sanitized.womenDetails = {
      employmentStatus: src.employmentStatus,
      maritalStatus: src.maritalStatus,
      occupation: src.occupation,
      isHouseholdHead: toBoolean(src.isHouseholdHead),
      skillTrainingInterest: toBoolean(src.skillTrainingInterest),
      bplCardHolder: toBoolean(src.bplCardHolder)
    };
  } else if (category === "personsWithDisabilities") {
    const src =
      body.disabilityDetails && typeof body.disabilityDetails === "object"
        ? body.disabilityDetails
        : legacyDetails;
    sanitized.disabilityDetails = {
      disabilityPercentage: toOptionalNumber(src.disabilityPercentage),
      disabilityType: src.disabilityType,
      certificateStatus: src.certificateStatus,
      assistanceRequirement: src.assistanceRequirement,
      bplCardHolder: toBoolean(src.bplCardHolder)
    };
  } else if (category === "seniorCitizens") {
    const src =
      body.seniorCitizenDetails && typeof body.seniorCitizenDetails === "object"
        ? body.seniorCitizenDetails
        : legacyDetails;
    sanitized.seniorCitizenDetails = {
      age: toOptionalNumber(src.age !== undefined ? src.age : src.seniorAge),
      pensionStatus: src.pensionStatus,
      bplCardHolder: toBoolean(src.bplCardHolder),
      livingArrangement: src.livingArrangement,
      healthcareSupportNeeded: toBoolean(src.healthcareSupportNeeded)
    };
  }

  return sanitized;
}

function formatValidationError(error) {
  if (!error || error.name !== "ValidationError" || !error.errors) {
    return null;
  }
  const messages = Object.values(error.errors).map((err) => err.message);
  return messages.join(" ");
}

/**
 * Factory for profile controller handlers (supports dependency injection for testing).
 */
function createProfileController(deps = {}) {
  const UserModel = deps.UserModel || User;
  const ProfileModel = deps.ProfileModel || Profile;

  async function resolveAuthenticatedDbUser(req, res) {
    const uid = req.firebaseUser && req.firebaseUser.uid;
    if (!uid) {
      res.status(401).json({
        success: false,
        message: "Unauthorized: Missing verified Firebase user."
      });
      return null;
    }

    const dbUser = await UserModel.findOne({ firebaseUid: uid })
      .select("_id firebaseUid email role isActive")
      .lean();

    if (!dbUser) {
      res.status(404).json({
        success: false,
        message: "User account not found. Please synchronize your account first."
      });
      return null;
    }

    if (dbUser.isActive === false) {
      res.status(403).json({
        success: false,
        message: "Forbidden: User account is deactivated."
      });
      return null;
    }

    return dbUser;
  }

  /**
   * GET /api/profile
   * Retrieves the logged-in user's profile from MongoDB.
   */
  async function getProfile(req, res, next) {
    try {
      const dbUser = await resolveAuthenticatedDbUser(req, res);
      if (!dbUser) return;

      const profile = await ProfileModel.findOne({ userId: dbUser._id }).lean();
      if (!profile) {
        return res.status(404).json({
          success: false,
          message: "Profile not found."
        });
      }

      return res.status(200).json({
        success: true,
        profile
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * POST /api/profile
   * Creates a new profile linked to the verified MongoDB User (prevents duplicates).
   */
  async function createProfile(req, res, next) {
    try {
      const dbUser = await resolveAuthenticatedDbUser(req, res);
      if (!dbUser) return;

      const existing = await ProfileModel.findOne({ userId: dbUser._id })
        .select("_id")
        .lean();

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Profile already exists for this user. Use PUT /api/profile to update it."
        });
      }

      const profileData = buildSanitizedProfileData(req.body);
      const createdProfile = await ProfileModel.create({
        userId: dbUser._id,
        ...profileData
      });

      return res.status(201).json({
        success: true,
        message: "Profile created successfully.",
        profile: createdProfile
      });
    } catch (error) {
      if (error && error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Profile already exists for this user."
        });
      }

      const validationMsg = formatValidationError(error);
      if (validationMsg) {
        return res.status(400).json({
          success: false,
          message: validationMsg
        });
      }

      return next(error);
    }
  }

  /**
   * PUT /api/profile
   * Updates the logged-in user's existing profile in MongoDB.
   */
  async function updateProfile(req, res, next) {
    try {
      const dbUser = await resolveAuthenticatedDbUser(req, res);
      if (!dbUser) return;

      const profile = await ProfileModel.findOne({ userId: dbUser._id });
      if (!profile) {
        return res.status(404).json({
          success: false,
          message: "Profile not found. Please create your profile first."
        });
      }

      const profileData = buildSanitizedProfileData(req.body);

      profile.fullName = profileData.fullName;
      profile.dateOfBirth = profileData.dateOfBirth;
      profile.gender = profileData.gender;
      profile.district = profileData.district;
      profile.annualFamilyIncome = profileData.annualFamilyIncome;
      profile.mobileNumber = profileData.mobileNumber;
      profile.category = profileData.category;
      profile.socialCategory = profileData.socialCategory;
      profile.karnatakaCasteCategory = profileData.karnatakaCasteCategory;
      profile.casteCertificateStatus = profileData.casteCertificateStatus;

      // Clear inactive category sub-documents so stale category data is not retained
      profile.studentDetails =
        profileData.category === "students" ? profileData.studentDetails : undefined;
      profile.womenDetails =
        profileData.category === "women" ? profileData.womenDetails : undefined;
      profile.disabilityDetails =
        profileData.category === "personsWithDisabilities"
          ? profileData.disabilityDetails
          : undefined;
      profile.seniorCitizenDetails =
        profileData.category === "seniorCitizens"
          ? profileData.seniorCitizenDetails
          : undefined;

      await profile.save();

      return res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        profile
      });
    } catch (error) {
      const validationMsg = formatValidationError(error);
      if (validationMsg) {
        return res.status(400).json({
          success: false,
          message: validationMsg
        });
      }

      return next(error);
    }
  }

  return {
    getProfile,
    createProfile,
    updateProfile
  };
}

const defaultController = createProfileController();

module.exports = defaultController;
module.exports.createProfileController = createProfileController;
module.exports.buildSanitizedProfileData = buildSanitizedProfileData;
