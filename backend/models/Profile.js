const mongoose = require("mongoose");

const BENEFICIARY_CATEGORIES = [
  "students",
  "women",
  "personsWithDisabilities",
  "seniorCitizens"
];

const SOCIAL_CATEGORIES = ["general", "sc", "st", "obc", "ews", "other"];
const KARNATAKA_CASTE_CATEGORIES = ["cat_1", "2a", "2b", "3a", "3b", "not_applicable"];
const CASTE_CERTIFICATE_STATUSES = ["available", "pending", "not_available"];

const studentDetailsSchema = new mongoose.Schema(
  {
    educationLevel: { type: String, trim: true },
    institutionType: { type: String, trim: true },
    course: { type: String, trim: true, maxlength: 150 },
    yearOfStudy: { type: String, trim: true },
    hostelResident: { type: Boolean },
    receivingOtherScholarship: { type: Boolean },
    marksPercentage: {
      type: Number,
      min: [0, "Marks percentage cannot be negative."],
      max: [100, "Marks percentage cannot exceed 100."]
    },
    hasDisability: { type: Boolean },
    disabilityPercentage: {
      type: Number,
      min: [0, "Disability percentage cannot be negative."],
      max: [100, "Disability percentage cannot exceed 100."]
    },
    certificateStatus: { type: String, trim: true }
  },
  { _id: false }
);

const womenDetailsSchema = new mongoose.Schema(
  {
    employmentStatus: { type: String, trim: true },
    maritalStatus: { type: String, trim: true },
    occupation: { type: String, trim: true, maxlength: 120 },
    isHouseholdHead: { type: Boolean },
    skillTrainingInterest: { type: Boolean },
    bplCardHolder: { type: Boolean }
  },
  { _id: false }
);

const disabilityDetailsSchema = new mongoose.Schema(
  {
    disabilityPercentage: {
      type: Number,
      min: [1, "Disability percentage must be at least 1."],
      max: [100, "Disability percentage cannot exceed 100."]
    },
    disabilityType: { type: String, trim: true },
    certificateStatus: { type: String, trim: true },
    assistanceRequirement: { type: String, trim: true },
    bplCardHolder: { type: Boolean }
  },
  { _id: false }
);

const seniorCitizenDetailsSchema = new mongoose.Schema(
  {
    age: {
      type: Number,
      min: [60, "Senior Citizens profile age must be 60 or above."],
      max: [120, "Age cannot exceed 120."]
    },
    pensionStatus: { type: String, trim: true },
    bplCardHolder: { type: Boolean },
    livingArrangement: { type: String, trim: true },
    healthcareSupportNeeded: { type: Boolean }
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
      unique: true
    },
    fullName: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters."],
      maxlength: [120, "Full name cannot exceed 120 characters."]
    },
    dateOfBirth: {
      type: Date,
      required: [true, "Date of birth is required."],
      validate: {
        validator(value) {
          return value instanceof Date && !Number.isNaN(value.getTime()) && value <= new Date();
        },
        message: "Date of birth cannot be in the future."
      }
    },
    gender: {
      type: String,
      required: [true, "Gender is required."],
      enum: {
        values: ["female", "male", "other"],
        message: "Gender must be 'female', 'male', or 'other'."
      },
      lowercase: true,
      trim: true
    },
    district: {
      type: String,
      required: [true, "District is required."],
      trim: true
    },
    annualFamilyIncome: {
      type: Number,
      required: [true, "Annual family income is required."],
      min: [0, "Annual family income cannot be negative."]
    },
    mobileNumber: {
      type: String,
      required: [true, "Mobile number is required."],
      trim: true,
      match: [/^[6-9]\d{9}$/, "Please provide a valid 10-digit Indian mobile number."]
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
    socialCategory: {
      type: String,
      enum: {
        values: SOCIAL_CATEGORIES,
        message: "Social category must be one of: general, sc, st, obc, ews, other."
      },
      lowercase: true,
      trim: true
    },
    karnatakaCasteCategory: {
      type: String,
      enum: {
        values: KARNATAKA_CASTE_CATEGORIES,
        message:
          "Karnataka caste category must be one of: cat_1, 2a, 2b, 3a, 3b, not_applicable."
      },
      lowercase: true,
      trim: true
    },
    casteCertificateStatus: {
      type: String,
      enum: {
        values: CASTE_CERTIFICATE_STATUSES,
        message: "Caste certificate status must be one of: available, pending, not_available."
      },
      lowercase: true,
      trim: true
    },
    // Category-specific eligibility information (all optional when not applicable)
    studentDetails: { type: studentDetailsSchema, default: undefined },
    womenDetails: { type: womenDetailsSchema, default: undefined },
    disabilityDetails: { type: disabilityDetailsSchema, default: undefined },
    seniorCitizenDetails: { type: seniorCitizenDetailsSchema, default: undefined }
  },
  {
    timestamps: true
  }
);

profileSchema.index({ category: 1, district: 1 });

const Profile = mongoose.models.Profile || mongoose.model("Profile", profileSchema);

module.exports = Profile;
module.exports.BENEFICIARY_CATEGORIES = BENEFICIARY_CATEGORIES;
module.exports.SOCIAL_CATEGORIES = SOCIAL_CATEGORIES;
module.exports.KARNATAKA_CASTE_CATEGORIES = KARNATAKA_CASTE_CATEGORIES;
module.exports.CASTE_CERTIFICATE_STATUSES = CASTE_CERTIFICATE_STATUSES;
