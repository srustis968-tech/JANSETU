const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const Scheme = require("../models/Scheme");

// Load backend/.env explicitly regardless of working directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

/**
 * DEMO DATA ONLY — FOR TESTING JANSETU FUNCTIONALITY
 * --------------------------------------------------
 * These four records are NOT real government schemes and MUST remain
 * labelled as DEMO DATA with verificationStatus: "pending" and no
 * fabricated official application URLs.
 */
const DEMO_SCHEMES = [
  {
    schemeId: "DEMO-STU-001",
    name: "DEMO DATA: Sample Student Academic Assistance Grant",
    description:
      "DEMO DATA ONLY for testing JANSETU student profile matching and scheme detail rendering. Not an official Karnataka government scheme.",
    category: "students",
    benefits:
      "DEMO DATA: Sample academic fee support and study allowance for testing eligibility output.",
    eligibility: {
      minAge: 16,
      maxAge: 30,
      maxAnnualIncome: 250000,
      districts: [],
      educationLevels: ["post_matric", "undergraduate", "postgraduate", "diploma", "professional"],
      institutionTypes: ["government", "aided", "private"],
      minMarksPercentage: 50,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "DEMO TEST RULE: Sample criteria used solely to test deterministic matching."
      ]
    },
    requiredDocuments: [
      "DEMO DATA: Sample Student ID / Enrollment Proof",
      "DEMO DATA: Sample Previous Academic Marksheet",
      "DEMO DATA: Sample Family Income Certificate"
    ],
    applicationProcedure: [
      "DEMO STEP 1: Complete your JANSETU Student profile.",
      "DEMO STEP 2: Prepare sample academic and income documents.",
      "DEMO STEP 3: Wait for an Admin-verified official application link before applying."
    ],
    officialWebsite: "",
    applicationDeadline: new Date("2027-03-31T23:59:59.000Z"),
    sourceName: "DEMO DATA — Test Catalog (Pending Official Verification)",
    verificationStatus: "pending",
    isActive: true
  },
  {
    schemeId: "DEMO-WOM-001",
    name: "DEMO DATA: Sample Women Livelihood & Skill Support",
    description:
      "DEMO DATA ONLY for testing JANSETU women beneficiary matching and scheme detail rendering. Not an official Karnataka government scheme.",
    category: "women",
    benefits:
      "DEMO DATA: Sample livelihood training and micro-enterprise support preview for testing.",
    eligibility: {
      minAge: 18,
      maxAge: 59,
      gender: ["female"],
      maxAnnualIncome: 300000,
      districts: [],
      maritalStatuses: ["single", "married", "widowed", "separated"],
      employmentStatuses: ["unemployed", "self_employed", "homemaker", "informal"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "DEMO TEST RULE: Sample criteria used solely to test deterministic matching."
      ]
    },
    requiredDocuments: [
      "DEMO DATA: Sample Identity Proof",
      "DEMO DATA: Sample Karnataka Residence Proof",
      "DEMO DATA: Sample Income Declaration"
    ],
    applicationProcedure: [
      "DEMO STEP 1: Complete your JANSETU Women beneficiary profile.",
      "DEMO STEP 2: Review sample eligibility requirements and documents.",
      "DEMO STEP 3: Wait for an Admin-verified official application link before applying."
    ],
    officialWebsite: "",
    applicationDeadline: new Date("2027-04-15T23:59:59.000Z"),
    sourceName: "DEMO DATA — Test Catalog (Pending Official Verification)",
    verificationStatus: "pending",
    isActive: true
  },
  {
    schemeId: "DEMO-PWD-001",
    name: "DEMO DATA: Sample Assistive Device & Disability Allowance",
    description:
      "DEMO DATA ONLY for testing JANSETU Persons with Disabilities matching and scheme detail rendering. Not an official Karnataka government scheme.",
    category: "personsWithDisabilities",
    benefits:
      "DEMO DATA: Sample monthly allowance and assistive equipment support preview for testing.",
    eligibility: {
      minAge: 5,
      maxAnnualIncome: 200000,
      districts: [],
      minDisabilityPercentage: 40,
      disabilityTypes: [
        "locomotor",
        "visual",
        "hearing",
        "speech",
        "intellectual",
        "multiple"
      ],
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "DEMO TEST RULE: Sample criteria used solely to test deterministic matching."
      ]
    },
    requiredDocuments: [
      "DEMO DATA: Sample UDID / Disability Certificate",
      "DEMO DATA: Sample Identity Proof",
      "DEMO DATA: Sample Annual Income Certificate"
    ],
    applicationProcedure: [
      "DEMO STEP 1: Complete your JANSETU Persons with Disabilities profile.",
      "DEMO STEP 2: Confirm disability percentage and certificate status.",
      "DEMO STEP 3: Wait for an Admin-verified official application link before applying."
    ],
    officialWebsite: "",
    applicationDeadline: new Date("2027-05-01T23:59:59.000Z"),
    sourceName: "DEMO DATA — Test Catalog (Pending Official Verification)",
    verificationStatus: "pending",
    isActive: true
  },
  {
    schemeId: "DEMO-SEN-001",
    name: "DEMO DATA: Sample Senior Citizen Welfare & Pension Support",
    description:
      "DEMO DATA ONLY for testing JANSETU Senior Citizens matching and scheme detail rendering. Not an official Karnataka government scheme.",
    category: "seniorCitizens",
    benefits:
      "DEMO DATA: Sample monthly pension and healthcare assistance preview for testing.",
    eligibility: {
      minAge: 60,
      maxAnnualIncome: 200000,
      districts: [],
      excludesExistingPension: true,
      requiresBplCard: false,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "DEMO TEST RULE: Sample criteria used solely to test deterministic matching."
      ]
    },
    requiredDocuments: [
      "DEMO DATA: Sample Age Proof (60+ Years)",
      "DEMO DATA: Sample Karnataka Residence Proof",
      "DEMO DATA: Sample Income / Ration Card"
    ],
    applicationProcedure: [
      "DEMO STEP 1: Complete your JANSETU Senior Citizens profile.",
      "DEMO STEP 2: Verify age and current pension status.",
      "DEMO STEP 3: Wait for an Admin-verified official application link before applying."
    ],
    officialWebsite: "",
    applicationDeadline: new Date("2027-05-30T23:59:59.000Z"),
    sourceName: "DEMO DATA — Test Catalog (Pending Official Verification)",
    verificationStatus: "pending",
    isActive: true
  }
];

/**
 * Safely upserts demonstration scheme records without creating duplicates,
 * deleting existing records, or overwriting verified scheme records.
 */
async function seedSchemes() {
  let insertedCount = 0;
  let updatedCount = 0;
  let skippedVerifiedCount = 0;

  try {
    await connectDB();

    for (const demoScheme of DEMO_SCHEMES) {
      const existing = await Scheme.findOne({ schemeId: demoScheme.schemeId })
        .select("verificationStatus")
        .lean();

      // Safety guard: never overwrite verified records with demonstration data
      if (existing && existing.verificationStatus === "verified") {
        skippedVerifiedCount += 1;
        console.log(`Skipped verified scheme: ${demoScheme.schemeId}`);
        continue;
      }

      const result = await Scheme.updateOne(
        { schemeId: demoScheme.schemeId },
        { $set: demoScheme },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        insertedCount += 1;
      } else if (result.modifiedCount > 0 || result.matchedCount > 0) {
        updatedCount += 1;
      }
    }

    console.log(
      `Scheme seeding completed. Inserted: ${insertedCount}, Updated: ${updatedCount}, Skipped (verified): ${skippedVerifiedCount}`
    );
  } catch (error) {
    console.error(`Scheme seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed.");
    }
  }
}

if (require.main === module) {
  seedSchemes();
}

module.exports = { DEMO_SCHEMES, seedSchemes };
