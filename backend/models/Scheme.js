const mongoose = require("mongoose");
const {
  BENEFICIARY_CATEGORIES,
  SOCIAL_CATEGORIES,
  KARNATAKA_CASTE_CATEGORIES
} = require("./Profile");

const categoryTierRuleSchema = new mongoose.Schema(
  {
    socialCategories: {
      type: [String],
      enum: SOCIAL_CATEGORIES,
      default: undefined
    },
    karnatakaCasteCategories: {
      type: [String],
      enum: KARNATAKA_CASTE_CATEGORIES,
      default: undefined
    },
    maxAnnualIncome: { type: Number, min: 0 },
    minMarksPercentage: { type: Number, min: 0, max: 100 }
  },
  { _id: false }
);

const eligibilityRulesSchema = new mongoose.Schema(
  {
    minAge: { type: Number, min: 0, max: 120 },
    maxAge: { type: Number, min: 0, max: 120 },
    gender: {
      type: [String],
      enum: ["female", "male", "other"],
      default: undefined
    },
    maxAnnualIncome: { type: Number, min: 0 },
    districts: { type: [String], default: undefined },
    educationLevels: { type: [String], default: undefined },
    institutionTypes: { type: [String], default: undefined },
    minMarksPercentage: { type: Number, min: 0, max: 100 },
    minDisabilityPercentage: { type: Number, min: 0, max: 100 },
    disabilityTypes: { type: [String], default: undefined },
    requiresDisabilityCertificate: { type: Boolean },
    maritalStatuses: { type: [String], default: undefined },
    employmentStatuses: { type: [String], default: undefined },
    excludesExistingPension: { type: Boolean },
    requiresBplCard: { type: Boolean },
    requiresHouseholdHead: { type: Boolean },
    requiresNonHostel: { type: Boolean },
    excludesOtherScholarship: { type: Boolean },
    requiresCompletedEducation: { type: Boolean },
    socialCategories: {
      type: [String],
      enum: SOCIAL_CATEGORIES,
      default: undefined
    },
    karnatakaCasteCategories: {
      type: [String],
      enum: KARNATAKA_CASTE_CATEGORIES,
      default: undefined
    },
    requiresCasteCertificate: { type: Boolean },
    categoryTierRules: {
      type: [categoryTierRuleSchema],
      default: undefined
    },
    karnatakaResidencyRequired: { type: Boolean, default: true },
    eligibilityNotes: { type: [String], default: undefined },
    otherConditions: { type: [String], default: undefined }
  },
  { _id: false }
);

const schemeUrlValidator = {
  validator(value) {
    if (!value) return true;
    return /^https?:\/\/.+/i.test(value);
  },
  message: "URL must start with http:// or https://."
};

const schemeSchema = new mongoose.Schema(
  {
    schemeId: {
      type: String,
      required: [true, "Scheme ID is required."],
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, "Scheme name is required."],
      trim: true,
      maxlength: [200, "Scheme name cannot exceed 200 characters."]
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [350, "Short description cannot exceed 350 characters."]
    },
    description: {
      type: String,
      required: [true, "Scheme description is required."],
      trim: true
    },
    governmentType: {
      type: String,
      enum: {
        values: ["Karnataka State", "Central", "Joint"],
        message: "Government type must be 'Karnataka State', 'Central', or 'Joint'."
      },
      default: "Karnataka State"
    },
    department: {
      type: String,
      trim: true,
      maxlength: [220, "Implementing department cannot exceed 220 characters."]
    },
    category: {
      type: String,
      required: [true, "Beneficiary category is required."],
      enum: {
        values: BENEFICIARY_CATEGORIES,
        message:
          "Category must be one of: students, women, personsWithDisabilities, seniorCitizens."
      }
    },
    categories: {
      type: [String],
      enum: {
        values: BENEFICIARY_CATEGORIES,
        message:
          "Each category must be one of: students, women, personsWithDisabilities, seniorCitizens."
      },
      default: undefined
    },
    benefits: {
      type: String,
      required: [true, "Scheme benefits summary is required."],
      trim: true
    },
    eligibility: {
      type: eligibilityRulesSchema,
      default: () => ({})
    },
    requiredDocuments: {
      type: [String],
      default: []
    },
    applicationProcedure: {
      type: [String],
      default: []
    },
    applicationMode: {
      type: String,
      enum: {
        values: ["Online", "Offline", "Both"],
        message: "Application mode must be 'Online', 'Offline', or 'Both'."
      },
      default: "Online"
    },
    applicationStatus: {
      type: String,
      enum: {
        values: ["open", "closed", "not_confirmed", "ongoing"],
        message: "Application status must be 'open', 'closed', 'not_confirmed', or 'ongoing'."
      },
      default: "not_confirmed"
    },
    officialInfoUrl: {
      type: String,
      trim: true,
      validate: schemeUrlValidator
    },
    officialApplyUrl: {
      type: String,
      trim: true,
      validate: schemeUrlValidator
    },
    sourceUrl: {
      type: String,
      trim: true,
      validate: schemeUrlValidator
    },
    officialWebsite: {
      type: String,
      trim: true,
      validate: schemeUrlValidator
    },
    applicationDeadline: {
      type: Date,
      default: null
    },
    lastVerifiedAt: {
      type: Date,
      default: null
    },
    sourceName: {
      type: String,
      trim: true
    },
    verificationStatus: {
      type: String,
      enum: {
        values: ["pending", "verified", "rejected"],
        message: "Verification status must be 'pending', 'verified', or 'rejected'."
      },
      default: "pending"
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

schemeSchema.index({ category: 1, verificationStatus: 1, isActive: 1 });
schemeSchema.index({ categories: 1, verificationStatus: 1, isActive: 1 });
schemeSchema.index({ applicationDeadline: 1 });

const Scheme = mongoose.models.Scheme || mongoose.model("Scheme", schemeSchema);

module.exports = Scheme;
