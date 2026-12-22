const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const Scheme = require("../models/Scheme");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const VERIFIED_DATE = new Date("2026-12-22T00:00:00.000Z");

/**
 * JANSETU — Comprehensive Verified Karnataka & Central Government Schemes Catalogue
 * ----------------------------------------------------------------------------------
 * Official sources consulted and verified live:
 * - https://web.umang.gov.in/landing/scheme/state/Karnataka
 * - https://ssp.karnataka.gov.in/ & https://ssp.postmatric.karnataka.gov.in/
 * - https://sevasindhu.karnataka.gov.in/ & https://sevasindhugs.karnataka.gov.in/
 * - https://dssp.karnataka.gov.in/dssp/
 * - https://kswdc.karnataka.gov.in/en
 * - https://kmdc.karnataka.gov.in/en & https://kmdconline.karnataka.gov.in/Portal/home
 * - https://dwdsc.karnataka.gov.in/en
 * - https://scholarships.gov.in/ & https://pmvidyalaxmi.co.in/
 * - https://www.myscheme.gov.in/ & https://www.dosje.gov.in/
 * - https://swavlambancard.gov.in/ & https://pmmvy.wcd.gov.in/
 * - https://beneficiary.nha.gov.in/ & https://www.indiapost.gov.in/banking-services/savings
 *
 * Strictly preserves:
 * - 20 previously verified active schemes (with upgraded distinct officialInfoUrl / officialApplyUrl / sourceUrl)
 * - Newly researched verified active Karnataka & Central schemes across all 4 categories
 * - 2 genuinely closed/inactive schemes (isActive: false, applicationStatus: "closed")
 * - 2 pending PwD schemes requiring annual district notification checks
 * - Existing DEMO-* pending records (never deleted or overwritten)
 */
const KARNATAKA_SCHEMES = [
  // ==================== 1. STUDENTS ====================
  {
    schemeId: "KAR-STU-SSP-POSTMATRIC",
    name: "Karnataka State Post-Matric Scholarship (SSP)",
    shortDescription:
      "Unified Karnataka DBT scholarship for SC, ST, Backward Classes (Cat-1/2A/3A/3B), and notified Minority students in post-matric courses.",
    description:
      "Unified state scholarship for Karnataka resident students belonging to SC, ST, Backward Classes (Cat-1, 2A, 3A, 3B), and notified Minorities pursuing post-matric education (PUC, ITI, Diploma, UG, PG, Ph.D.).",
    governmentType: "Karnataka State",
    department: "Centre for e-Governance / Social Welfare, Tribal Welfare, BCWD & Minority Welfare Depts.",
    category: "students",
    categories: ["students"],
    benefits:
      "Tuition fee reimbursement and maintenance allowance disbursed via Direct Benefit Transfer (DBT) to an Aadhaar-seeded bank account as per respective department norms.",
    eligibility: {
      maxAnnualIncome: 250000,
      educationLevels: ["post_matric", "undergraduate", "postgraduate", "diploma", "professional"],
      institutionTypes: ["government", "aided", "private"],
      socialCategories: ["sc", "st", "obc"],
      karnatakaCasteCategories: ["cat_1", "2a", "2b", "3a", "3b"],
      requiresCasteCertificate: true,
      karnatakaResidencyRequired: true,
      eligibilityNotes: [
        "Bank account must be Aadhaar-seeded (NPCI mapped) for DBT."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card of Student and Parents",
      "Valid Caste & Income Certificate (15-digit RD Number from NadaKacheri)",
      "SATS ID or College Registration Number",
      "Previous Qualifying Exam Marksheet & Fee Receipt",
      "e-Attestation ID (for applicable Degree/PG/Ph.D. courses)"
    ],
    applicationProcedure: [
      "Visit https://ssp.postmatric.karnataka.gov.in/ and create an SSP student account using Aadhaar.",
      "Log in and fetch academic, caste, and income details via SATS/RD numbers.",
      "Complete e-attestation if prompted, verify Aadhaar-seeded bank details, and submit online."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://ssp.karnataka.gov.in/",
    officialApplyUrl: "https://ssp.postmatric.karnataka.gov.in/",
    sourceUrl: "https://ssp.karnataka.gov.in/",
    officialWebsite: "https://ssp.postmatric.karnataka.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "State Scholarship Portal (SSP), Government of Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-STU-VIDYASIRI",
    name: "Karnataka Vidyasiri Food and Accommodation Scholarship Scheme",
    shortDescription:
      "Monthly food and accommodation allowance for Karnataka Backward Class post-matric students not residing in government hostels.",
    description:
      "Food and accommodation financial assistance administered by the Backward Classes Welfare Department, Government of Karnataka, for post-matric students who have not secured admission in government or aided hostels.",
    governmentType: "Karnataka State",
    department: "Backward Classes Welfare Department (BCWD), Government of Karnataka",
    category: "students",
    categories: ["students"],
    benefits:
      "Rs. 1,500 per month (for 10 months, up to Rs. 15,000 per academic year) towards food and accommodation expenses via DBT.",
    eligibility: {
      maxAnnualIncome: 250000,
      educationLevels: ["post_matric", "undergraduate", "postgraduate", "diploma", "professional"],
      institutionTypes: ["government", "aided", "private"],
      minMarksPercentage: 55,
      requiresNonHostel: true,
      karnatakaCasteCategories: ["cat_1", "2a", "3a", "3b"],
      requiresCasteCertificate: true,
      categoryTierRules: [
        {
          karnatakaCasteCategories: ["cat_1"],
          maxAnnualIncome: 250000,
          minMarksPercentage: 55
        },
        {
          karnatakaCasteCategories: ["2a", "3a", "3b"],
          maxAnnualIncome: 100000,
          minMarksPercentage: 65
        }
      ],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Rural students must generally live at least 5 km from their college or study in another town/city."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & SSP Student ID",
      "Backward Classes Caste & Income Certificate (RD Number)",
      "Non-Hostel Certificate / Declaration",
      "Previous Exam Marksheet & College Admission Proof",
      "Aadhaar-seeded Bank Account"
    ],
    applicationProcedure: [
      "Log in to https://ssp.postmatric.karnataka.gov.in/ using your SSP credentials.",
      "Select Post-Matric / Vidyasiri options under Backward Classes Welfare Department.",
      "Enter RD caste/income numbers, verify hostel non-residence, and submit before deadline."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/vfas",
    officialApplyUrl: "https://ssp.postmatric.karnataka.gov.in/",
    sourceUrl: "https://www.myscheme.gov.in/schemes/vfas",
    officialWebsite: "https://ssp.postmatric.karnataka.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Backward Classes Welfare Dept. / SSP / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-CSSS",
    name: "PM-USP Central Sector Scheme of Scholarship for College and University Students",
    shortDescription:
      "Central merit-cum-means scholarship (Rs. 12,000–20,000/year) for meritorious regular college and university students.",
    description:
      "Central Government merit-cum-means scholarship on the National Scholarship Portal for regular undergraduate and postgraduate students from Karnataka and across India.",
    governmentType: "Central",
    department: "Department of Higher Education, Ministry of Education, Government of India",
    category: "students",
    categories: ["students"],
    benefits:
      "Rs. 12,000 per annum at graduation (first 3 years) and Rs. 20,000 per annum at postgraduate level / 4th–5th year integrated courses.",
    eligibility: {
      maxAnnualIncome: 450000,
      educationLevels: ["undergraduate", "postgraduate"],
      minMarksPercentage: 50,
      excludesOtherScholarship: true,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Fresh applicants must be above the 80th percentile in Class XII Board examinations in their stream.",
        "Must be enrolled in a regular (non-correspondence, non-diploma) degree course."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & OTR (One Time Registration) on NSP",
      "Class XII Marksheet / Qualifying Exam Marksheet",
      "Family Income Certificate",
      "Bonafide Certificate from College/University"
    ],
    applicationProcedure: [
      "Complete OTR and register on the National Scholarship Portal at https://scholarships.gov.in/.",
      "Select PM-USP Central Sector Scheme of Scholarship for College and University Students.",
      "Upload required documents and submit for institution and state verification."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/csss-cus",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://www.myscheme.gov.in/schemes/csss-cus",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Ministry of Education / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-STU-YUVANIDHI",
    name: "Karnataka Yuva Nidhi Scheme",
    shortDescription:
      "Monthly unemployment allowance (Rs. 3,000 graduates / Rs. 1,500 diploma) for recent unemployed Karnataka graduates.",
    description:
      "Karnataka Government unemployment assistance guarantee scheme for permanent residents who completed a regular Degree or Diploma (2022-23 academic year onwards) and remain unemployed for at least 180 days without pursuing higher studies.",
    governmentType: "Karnataka State",
    department: "Department of Skill Development, Entrepreneurship & Livelihood, Govt. of Karnataka",
    category: "students",
    categories: ["students"],
    benefits:
      "Rs. 3,000 per month for unemployed degree graduates and Rs. 1,500 per month for unemployed diploma holders for up to 2 years (or until employment/self-employment).",
    eligibility: {
      educationLevels: ["undergraduate", "postgraduate", "diploma", "professional"],
      requiresCompletedEducation: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Must have passed a regular Degree or Diploma from 2022-23 academic year onwards and have at least 6 years of Karnataka domicile history.",
        "Must remain unemployed for at least 180 days (6 months) after final exam results and not be enrolled in higher education."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Aadhaar-linked Bank Account",
      "Degree / Diploma Marks Card or Provisional Passing Certificate",
      "Karnataka Domicile Proof (6+ years education/residence)",
      "Self-declaration of Unemployment Status"
    ],
    applicationProcedure: [
      "Apply online directly via Seva One (Karnataka Guarantee Services) at https://sevaone.karnataka.gov.in/directApply.do?serviceId=2079 or through Grama One / Karnataka One / Bengaluru One.",
      "Authenticate via Aadhaar OTP, link degree/diploma credentials, and submit monthly unemployment self-declarations."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://sevasindhugs.karnataka.gov.in/",
    officialApplyUrl: "https://sevaone.karnataka.gov.in/directApply.do?serviceId=2079",
    sourceUrl: "https://sevasindhugs.karnataka.gov.in/",
    officialWebsite: "https://sevaone.karnataka.gov.in/directApply.do?serviceId=2079",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Seva Sindhu Guarantee Portal, Government of Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-STU-ARIVU-KMDC",
    name: "Arivu Education Loan Scheme (KMDC)",
    shortDescription:
      "Subsidized education loan up to Rs. 1,00,000/year at 2% interest for notified Minority professional course students in Karnataka.",
    description:
      "Education loan scheme administered by Karnataka Minorities Development Corporation (KMDC) for students from notified religious minority communities admitted to professional courses (MBBS, BE/B.Tech, BDS, etc.) through KEA counselling.",
    governmentType: "Karnataka State",
    department: "Karnataka Minorities Development Corporation (KMDC), Minority Welfare Department",
    category: "students",
    categories: ["students"],
    benefits:
      "Education loan assistance of Rs. 50,000 to Rs. 1,00,000 per year (varies by course) at 2% annual interest rate.",
    eligibility: {
      maxAnnualIncome: 800000,
      educationLevels: ["undergraduate", "postgraduate", "professional"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Applicant must belong to a notified religious minority community (Muslim, Christian, Jain, Buddhist, Sikh, Parsi).",
        "Must have secured admission via KEA (CET/NEET/PGCET) counselling."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Karnataka Permanent Residence Proof",
      "Minority Caste & Family Income Certificate (<= Rs. 8 Lakh)",
      "KEA CET/NEET/PGCET Admission Order & Fee Structure",
      "Previous Marks Cards & Aadhaar-linked Bank Account"
    ],
    applicationProcedure: [
      "Review guidelines at https://kmdc.karnataka.gov.in/4/arivu-education-loan-scheme/en.",
      "Apply online via KMDC Online Portal at https://kmdconline.karnataka.gov.in/Portal/home using Aadhaar OTP."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://kmdc.karnataka.gov.in/4/arivu-education-loan-scheme/en",
    officialApplyUrl: "https://kmdconline.karnataka.gov.in/Portal/home",
    sourceUrl: "https://www.myscheme.gov.in/schemes/aels",
    officialWebsite: "https://kmdconline.karnataka.gov.in/Portal/home",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Karnataka Minorities Development Corporation (KMDC) / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-AICTE-PRAGATI",
    name: "AICTE Pragati Scholarship Scheme for Girl Students",
    shortDescription:
      "Rs. 50,000/year AICTE scholarship for meritorious girl students pursuing technical Degree or Diploma courses.",
    description:
      "Central scholarship implemented by AICTE through the National Scholarship Portal providing financial support to girl students admitted to 1st year or 2nd year (lateral entry) of AICTE-approved technical Degree or Diploma programmes.",
    governmentType: "Central",
    department: "All India Council for Technical Education (AICTE), Ministry of Education",
    category: "students",
    categories: ["students"],
    benefits:
      "Rs. 50,000 per annum as lump-sum assistance for every year of study (up to 4 years for Degree / 3 years for Diploma).",
    eligibility: {
      gender: ["female"],
      maxAnnualIncome: 800000,
      educationLevels: ["diploma", "undergraduate", "professional"],
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Must be admitted to 1st year or 2nd year (lateral entry) of a technical Degree/Diploma in an AICTE-approved institution (maximum two girl children per family)."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & NSP OTR Registration",
      "Class X / XII / Diploma Qualifying Marksheet",
      "Annual Family Income Certificate (< Rs. 8 Lakh)",
      "Admission Letter & Bonafide Certificate from AICTE-approved Institute"
    ],
    applicationProcedure: [
      "Apply online via National Scholarship Portal at https://scholarships.gov.in/ during the AICTE Pragati window.",
      "Upload institute admission and income certificates for head-of-institution and AICTE verification."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/psgs-deg",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2010_G.pdf",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "AICTE / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-AICTE-SAKSHAM",
    name: "AICTE Saksham Scholarship Scheme for Specially-Abled Students",
    shortDescription:
      "Rs. 50,000/year AICTE technical scholarship for students with 40%+ benchmark disability pursuing Degree or Diploma.",
    description:
      "Central scheme implemented by AICTE through NSP supporting differently abled students (40% or more disability) pursuing technical Degree or Diploma courses in AICTE-approved institutions.",
    governmentType: "Central",
    department: "All India Council for Technical Education (AICTE), Ministry of Education",
    category: "students",
    categories: ["students", "personsWithDisabilities"],
    benefits:
      "Rs. 50,000 per annum as lump-sum assistance for tuition, books, and learning equipment (max 4 years Degree / 3 years Diploma).",
    eligibility: {
      maxAnnualIncome: 800000,
      educationLevels: ["diploma", "undergraduate", "professional"],
      minDisabilityPercentage: 40,
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Must be admitted to 1st year or 2nd year (lateral entry) of an AICTE-approved Degree or Diploma course."
      ]
    },
    requiredDocuments: [
      "UDID Card / Disability Certificate (40%+)",
      "Aadhaar Card & NSP OTR Registration",
      "Annual Family Income Certificate (< Rs. 8 Lakh)",
      "Admission Proof & Bonafide Certificate"
    ],
    applicationProcedure: [
      "Apply online on the National Scholarship Portal at https://scholarships.gov.in/ under AICTE Saksham Scholarship."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/sak-deg",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://www.aicte.gov.in/sites/default/files/stdc/FAQs-Saksham%20Scheme.pdf",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "AICTE / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-NMMSS",
    name: "National Means-cum-Merit Scholarship Scheme (NMMSS)",
    shortDescription:
      "Rs. 12,000/year central merit scholarship for Class IX–XII Government/Aided school students from lower-income families.",
    description:
      "Central Sector Scholarship implemented by the Department of School Education & Literacy to prevent school dropouts after Class VIII and encourage students in Government and Government-aided schools to complete Class XII.",
    governmentType: "Central",
    department: "Department of School Education & Literacy, Ministry of Education",
    category: "students",
    categories: ["students"],
    benefits:
      "Rs. 12,000 per annum (Rs. 1,000/month) via DBT from Class IX through Class XII.",
    eligibility: {
      maxAnnualIncome: 350000,
      educationLevels: ["pre_matric", "post_matric"],
      institutionTypes: ["government", "aided"],
      minMarksPercentage: 55,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Applicant must clear the State-level Class VIII NMMS Selection Examination (50% qualifying marks relaxation for SC/ST) and continue as a regular student in a Government or Government-aided school."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & NSP Registration",
      "Class VII/VIII & Previous Class Marksheet",
      "Parental Income Certificate (<= Rs. 3,50,000)",
      "School Bonafide Certificate (Government / Aided School)"
    ],
    applicationProcedure: [
      "Appear for the State NMMS Class VIII selection test conducted via Karnataka DSERT/school board.",
      "Once selected, apply/renew annually on the National Scholarship Portal at https://scholarships.gov.in/."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/nmmss",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://www.dsel-education.gov.in/offerings/schemes-and-services/details/national-means-cum-merit-scholarship-scheme-IzNyYTMtQWa",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Ministry of Education / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-PM-VIDYALAXMI",
    name: "PM-Vidyalaxmi Education Loan Portal",
    shortDescription:
      "Single-window central portal connecting higher-education students with bank education loan schemes.",
    description:
      "Unified central education loan application and tracking portal operated for students seeking institutional bank loans for higher education across India.",
    governmentType: "Central",
    department: "Department of Higher Education & Dept. of Financial Services, Govt. of India",
    category: "students",
    categories: ["students"],
    benefits:
      "Single common education loan application submitted simultaneously to participating banks with online status tracking.",
    eligibility: {
      educationLevels: ["undergraduate", "postgraduate", "diploma", "professional"],
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Admission must be secured in a recognized higher education institution meeting participating bank / QHEI norms."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & PAN Card",
      "College Admission Offer & Fee Structure",
      "Previous Academic Marksheets",
      "Co-applicant / Family Income Proofs"
    ],
    applicationProcedure: [
      "Register on https://pmvidyalaxmi.co.in/ and complete the Common Education Loan Application Form (CELAF).",
      "Select participating banks and upload admission and KYC documents."
    ],
    applicationMode: "Online",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://pmvidyalaxmi.co.in/",
    officialApplyUrl: "https://pmvidyalaxmi.co.in/",
    sourceUrl: "https://pmvidyalaxmi.co.in/",
    officialWebsite: "https://pmvidyalaxmi.co.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "PM-Vidyalaxmi Portal, Government of India",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-PWD-PREMATRIC",
    name: "Pre-Matric Scholarship for Students with Disabilities",
    shortDescription:
      "Central DEPwD financial scholarship via NSP for Class IX and X students with 40%+ disability.",
    description:
      "Central scholarship scheme implemented by the Department of Empowerment of Persons with Disabilities (DEPwD) for regular full-time Class IX and X students with 40% or more benchmark disability.",
    governmentType: "Central",
    department: "Department of Empowerment of Persons with Disabilities (DEPwD), Govt. of India",
    category: "students",
    categories: ["students", "personsWithDisabilities"],
    benefits:
      "Pre-matric academic maintenance, book grant, and disability allowance disbursed via DBT through the National Scholarship Portal.",
    eligibility: {
      maxAnnualIncome: 250000,
      educationLevels: ["pre_matric"],
      minDisabilityPercentage: 40,
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Student must be enrolled full-time in Class IX or Class X in a Government or recognized school and not repeating the class."
      ]
    },
    requiredDocuments: [
      "UDID Card or UDID Enrolment Number & Disability Certificate (40%+)",
      "Aadhaar Card",
      "Parental / Guardian Annual Income Certificate",
      "Previous Class Marksheet & School Bonafide Certificate"
    ],
    applicationProcedure: [
      "Register on the National Scholarship Portal (https://scholarships.gov.in/) with UDID and Aadhaar details.",
      "Select Pre-Matric Scholarship for Students with Disabilities and submit documents."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/premssd",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://www.myscheme.gov.in/schemes/premssd",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "DEPwD / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-STU-PWD-POSTMATRIC",
    name: "Post-Matric Scholarship for Students with Disabilities",
    shortDescription:
      "Central DEPwD maintenance, fee, and disability allowance via NSP for post-matric students with 40%+ disability.",
    description:
      "Central scholarship scheme implemented by DEPwD for students with 40% or more benchmark disability pursuing Class XI, XII, ITI, Polytechnic, Diploma, Undergraduate, or Postgraduate courses.",
    governmentType: "Central",
    department: "Department of Empowerment of Persons with Disabilities (DEPwD), Govt. of India",
    category: "personsWithDisabilities",
    categories: ["students", "personsWithDisabilities"],
    benefits:
      "Maintenance allowance, disability allowance, and tuition/compulsory fee support via DBT through the National Scholarship Portal.",
    eligibility: {
      maxAnnualIncome: 250000,
      educationLevels: ["post_matric", "undergraduate", "postgraduate", "diploma", "professional"],
      minDisabilityPercentage: 40,
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Student must be enrolled regularly in a recognized post-matric course and not repeating the academic year."
      ]
    },
    requiredDocuments: [
      "UDID Card / Medical Disability Certificate (40%+)",
      "Aadhaar Card",
      "Parental Annual Income Certificate",
      "Previous Exam Marksheet & Fee Receipt / Bonafide Certificate"
    ],
    applicationProcedure: [
      "Register on the National Scholarship Portal (https://scholarships.gov.in/) and link UDID credentials.",
      "Submit application for institutional and state-level verification."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://depwd.gov.in/en/scholarship-post-matric/",
    officialApplyUrl: "https://scholarships.gov.in/ApplicationForm/",
    sourceUrl: "https://www.myscheme.gov.in/schemes/post-dis",
    officialWebsite: "https://scholarships.gov.in/ApplicationForm/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "DEPwD / National Scholarship Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },

  // ==================== 2. WOMEN ====================
  {
    schemeId: "KAR-WOM-UDYOGINI",
    name: "Udyogini Scheme (Karnataka State Women's Development Corporation)",
    shortDescription:
      "Subsidized micro-enterprise loans (up to Rs. 3,00,000 with 30%–50% capital subsidy) for women entrepreneurs in Karnataka.",
    description:
      "State-sponsored self-employment and entrepreneurship scheme implemented by KSWDC providing subsidized bank loans up to Rs. 3,00,000 (with 30% to 50% government subsidy depending on social category) for women starting trade, service, or manufacturing micro-enterprises.",
    governmentType: "Karnataka State",
    department: "Karnataka State Women's Development Corporation (KSWDC), DWCD",
    category: "women",
    categories: ["women"],
    benefits:
      "Collateral-free bank loan up to Rs. 3,00,000 with 30%–50% capital subsidy and business/trade training support.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      gender: ["female"],
      maxAnnualIncome: 150000,
      employmentStatuses: ["unemployed", "self_employed", "homemaker", "informal"],
      categoryTierRules: [
        {
          socialCategories: ["sc", "st"],
          maxAnnualIncome: 200000
        }
      ],
      karnatakaResidencyRequired: true,
      eligibilityNotes: [
        "Annual family income limit is under Rs. 1,50,000 for General/Special categories and up to Rs. 2,00,000 for SC/ST women; income ceiling is relaxed for widows or women with disabilities."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card",
      "Family Income Certificate",
      "Caste Certificate (if applying under SC/ST/Special category)",
      "Bank Passbook Details & Passport-size Photographs",
      "Micro-enterprise Project Report / Business Plan"
    ],
    applicationProcedure: [
      "Review details at https://kswdc.karnataka.gov.in/21/udyogini/en.",
      "Submit your application and business project report through your district KSWDC / CDPO office or designated participating banks when district applications open."
    ],
    applicationMode: "Offline",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://kswdc.karnataka.gov.in/21/udyogini/en",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/us-karnataka",
    officialWebsite: "https://kswdc.karnataka.gov.in/21/udyogini/en",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "KSWDC / myScheme / UMANG Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-SHAKTI",
    name: "Karnataka Shakti Scheme (Free Bus Travel for Women)",
    shortDescription:
      "Free public bus travel for Karnataka resident women across ordinary and express state RTC buses.",
    description:
      "Karnataka Government public transport guarantee scheme enabling free travel for women and girl students domiciled in Karnataka across ordinary and express non-luxury state transport buses.",
    governmentType: "Karnataka State",
    department: "Transport Department, Government of Karnataka",
    category: "women",
    categories: ["women"],
    benefits:
      "Zero-ticket free travel across KSRTC, BMTC, NWKRTC, and KKRTC ordinary and express (non-luxury) buses within Karnataka.",
    eligibility: {
      gender: ["female"],
      karnatakaResidencyRequired: true,
      eligibilityNotes: [
        "Applicable to women, girl students, and gender minorities permanently domiciled in Karnataka."
      ]
    },
    requiredDocuments: [
      "Karnataka Residence / Photo Identity Proof (Aadhaar Card, Voter ID, Driving Licence, or Passport)"
    ],
    applicationProcedure: [
      "Carry valid government-issued Karnataka photo ID (Aadhaar Card, Voter ID, Driving Licence, etc.) while boarding ordinary/express state RTC buses (KSRTC, BMTC, NWKRTC, KKRTC) to obtain a zero-fare Shakti ticket directly from the conductor."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://sevasindhugs.karnataka.gov.in/",
    officialApplyUrl: "",
    sourceUrl: "https://sevasindhugs.karnataka.gov.in/",
    officialWebsite: "https://sevasindhugs.karnataka.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Transport Department / Seva Sindhu Guarantee Portal",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-GRUHALAKSHMI",
    name: "Karnataka Gruha Lakshmi Scheme",
    shortDescription:
      "Rs. 2,000/month DBT assistance for women heads of households listed on Karnataka ration cards.",
    description:
      "Karnataka State Guarantee Scheme administered by the Department of Women and Child Development providing Rs. 2,000 per month to the woman head of the family listed on Antyodaya, BPL, or APL ration cards.",
    governmentType: "Karnataka State",
    department: "Department of Women and Child Development (DWCD), Government of Karnataka",
    category: "women",
    categories: ["women"],
    benefits:
      "Rs. 2,000 per month (Rs. 24,000/year) transferred directly via DBT to the woman head of the household.",
    eligibility: {
      minAge: 18,
      gender: ["female"],
      requiresHouseholdHead: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Applicant must be listed as the woman head of the family on a Karnataka Antyodaya, BPL, or APL ration card (only one woman per family).",
        "Neither the woman head nor her spouse may be an income taxpayer or registered GST payer."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card of Applicant (and Spouse, if married)",
      "Antyodaya / BPL / APL Ration Card",
      "Aadhaar-linked Bank Account Details",
      "Registered Mobile Number"
    ],
    applicationProcedure: [
      "Apply online through the Gruha Lakshmi Guarantee Portal at https://sevasindhugs1.karnataka.gov.in/gl-sp/ (linked via https://sevasindhugs.karnataka.gov.in/) or visit Grama One / Karnataka One / Bengaluru One / Bapuji Seva Kendra.",
      "Track DBT status via https://sevasindhu.karnataka.gov.in/Gruha_lakshmi_DBT/Tracker_Eng."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/gls",
    officialApplyUrl: "https://sevasindhugs1.karnataka.gov.in/gl-sp/",
    sourceUrl: "https://sevasindhugs.karnataka.gov.in/",
    officialWebsite: "https://sevasindhugs1.karnataka.gov.in/gl-sp/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Seva Sindhu Guarantee Portal / DWCD / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-DESTITUTE-WIDOW",
    name: "Karnataka Destitute Widow Pension Scheme",
    shortDescription:
      "Monthly state social security DBT pension for economically vulnerable widows domiciled in Karnataka.",
    description:
      "State social security monthly pension administered by the Directorate of Social Security and Pensions (Revenue Department) for economically vulnerable widows domiciled in Karnataka.",
    governmentType: "Karnataka State",
    department: "Directorate of Social Security & Pensions (DSSP), Revenue Department",
    category: "women",
    categories: ["women"],
    benefits:
      "Monthly financial pension credited via Direct Benefit Transfer (DBT) to the beneficiary's Aadhaar-linked bank account.",
    eligibility: {
      minAge: 18,
      gender: ["female"],
      maritalStatuses: ["widowed"],
      requiresBplCard: true,
      karnatakaResidencyRequired: true,
      eligibilityNotes: [
        "Applicant must be a widow meeting state BPL / destitute low-income criteria (central IGNWPS overlap covers ages 40-79 under BPL)."
      ]
    },
    requiredDocuments: [
      "Husband's Death Certificate",
      "Aadhaar Card & Age Proof",
      "Karnataka Residence / Domicile Proof",
      "BPL Ration Card / Income Certificate",
      "Aadhaar-linked Bank Passbook"
    ],
    applicationProcedure: [
      "Apply online via https://sevasindhu.karnataka.gov.in/ or offline at NadaKacheri / Atalji Janasnehi Kendra / Tahsildar office.",
      "Track pension status via https://dssp.karnataka.gov.in/dssp/Beneficiary_Status.aspx."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/Widow_Scheme.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://dssp.karnataka.gov.in/dssp/Widow_Scheme.aspx",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/Widow_Scheme.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Directorate of Social Security & Pensions (DSSP), Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-MANASWINI",
    name: "Karnataka Manaswini Pension Scheme",
    shortDescription:
      "Rs. 800/month DBT social security pension for unmarried, divorced, or separated BPL women aged 40–64 in Karnataka.",
    description:
      "State pension scheme administered by the Directorate of Social Security and Pensions (Revenue Department) providing monthly financial support to unmarried, divorced, or destitute women aged 40–64 from BPL households in Karnataka.",
    governmentType: "Karnataka State",
    department: "Directorate of Social Security & Pensions (DSSP), Revenue Department",
    category: "women",
    categories: ["women"],
    benefits:
      "Rs. 800 per month financial pension credited via DBT to an Aadhaar-linked bank account (transitions to Senior Citizen pension at age 65).",
    eligibility: {
      minAge: 40,
      maxAge: 64,
      gender: ["female"],
      maxAnnualIncome: 120000,
      maritalStatuses: ["single", "separated"],
      requiresBplCard: true,
      karnatakaResidencyRequired: true
    },
    requiredDocuments: [
      "Aadhaar Card & Age Proof (40–64 Years)",
      "BPL Ration Card / Income Certificate (<= Rs. 1,20,000)",
      "Karnataka Residence Proof",
      "Unmarried / Divorce / Separation Self-Declaration & Revenue Verification",
      "Aadhaar-linked Bank Account"
    ],
    applicationProcedure: [
      "Review scheme rules at https://dssp.karnataka.gov.in/dssp/Manaswini.aspx.",
      "Apply online via https://sevasindhu.karnataka.gov.in/ or in person at NadaKacheri / Atalji Janasnehi Kendra."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/Manaswini.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://dssp.karnataka.gov.in/dssp/Manaswini.aspx",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/Manaswini.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Directorate of Social Security & Pensions (DSSP), Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-SHRAMASHAKTHI",
    name: "Shramashakthi Special Women's Scheme (Karnataka)",
    shortDescription:
      "Subsidized micro-business loan (Rs. 50,000 with up to 50% back-ended subsidy) for minority single/widowed/separated women.",
    description:
      "Economic empowerment scheme implemented by the Karnataka Minorities Development Corporation providing financial assistance for micro-business and self-employment among unmarried, widowed, or divorced minority women.",
    governmentType: "Karnataka State",
    department: "Karnataka Minorities Development Corporation (KMDC), Minority Welfare Dept.",
    category: "women",
    categories: ["women"],
    benefits:
      "Loan up to Rs. 50,000 at 4% interest with up to 50% (Rs. 25,000) back-ended subsidy on timely repayment.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      gender: ["female"],
      maxAnnualIncome: 350000,
      maritalStatuses: ["single", "widowed", "separated"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Must belong to a notified religious minority community (Muslim, Christian, Jain, Buddhist, Sikh, Parsi).",
        "No family member should be a State/Central Government or PSU employee, and applicant must not have availed other KMDCL loans (except Arivu) in the last 5 years."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Karnataka Permanent Residence Proof",
      "Minority Caste & Income Certificate",
      "Bank Account Details & Photographs",
      "Self-Employment / Micro-Business Proposal"
    ],
    applicationProcedure: [
      "Read scheme norms at https://kmdc.karnataka.gov.in/22/shrama-shakthi/en.",
      "Apply online via KMDC Portal at https://kmdconline.karnataka.gov.in/Portal/home."
    ],
    applicationMode: "Online",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://kmdc.karnataka.gov.in/22/shrama-shakthi/en",
    officialApplyUrl: "https://kmdconline.karnataka.gov.in/Portal/home",
    sourceUrl: "https://kmdc.karnataka.gov.in/22/shrama-shakthi/en",
    officialWebsite: "https://kmdconline.karnataka.gov.in/Portal/home",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Karnataka Minorities Development Corporation (KMDC)",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-WOM-PMMVY",
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    shortDescription:
      "Central maternity cash incentive via DBT for pregnant women and lactating mothers.",
    description:
      "Central maternity benefit scheme providing partial wage-loss compensation and health/nutrition support to pregnant women and lactating mothers from socially and economically disadvantaged groups.",
    governmentType: "Central",
    department: "Ministry of Women & Child Development, Government of India",
    category: "women",
    categories: ["women"],
    benefits:
      "Rs. 5,000 direct cash maternity incentive in instalments for the first living child (and extended benefit for a second living child if a girl child).",
    eligibility: {
      minAge: 18,
      gender: ["female"],
      maxAnnualIncome: 800000,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Applicant must be a pregnant woman or lactating mother (1st living child, or 2nd child if girl child).",
        "Must belong to an eligible category such as BPL, SC/ST, Divyangjan, PM-JAY, e-Shram, MGNREGA cardholder, or family income below Rs. 8 Lakh/year."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Aadhaar-mapped Bank/Post Office Passbook",
      "Mother and Child Protection (MCP) / RCHI Card",
      "Category / Income / BPL / e-Shram Eligibility Proof",
      "Active Mobile Number"
    ],
    applicationProcedure: [
      "Register online via https://pmmvy.wcd.gov.in/ or through your nearest Anganwadi Centre / ASHA worker.",
      "Submit MCP card and Aadhaar-linked bank details to receive DBT instalments."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/pmmvy",
    officialApplyUrl: "https://pmmvy.wcd.gov.in/",
    sourceUrl: "https://pmmvy.wcd.gov.in/",
    officialWebsite: "https://pmmvy.wcd.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Ministry of Women & Child Development / PMMVY Portal / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-BHAGYALAKSHMI",
    name: "Karnataka Bhagyalakshmi Girl Child Scheme",
    shortDescription:
      "Financial maturity security & education support for up to two girl children in Karnataka BPL families.",
    description:
      "Flagship Karnataka DWCD welfare scheme supporting the birth, health, and education of up to two girl children in Below Poverty Line (BPL) families through long-term maturity deposits.",
    governmentType: "Karnataka State",
    department: "Department of Women & Child Development (DWCD), Government of Karnataka",
    category: "women",
    categories: ["women"],
    benefits:
      "Savings/maturity bond created in the name of eligible BPL girl child (up to 2 girl children per family), maturing after age 18/21 subject to school continuation and legal marriage age norms.",
    eligibility: {
      maxAge: 18,
      gender: ["female"],
      requiresBplCard: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Limited to up to two girl children born in a Karnataka BPL household; child's birth must be registered within the prescribed time window."
      ]
    },
    requiredDocuments: [
      "Girl Child's Birth Certificate",
      "BPL Ration Card of Parents",
      "Aadhaar Card of Parents & Karnataka Residence Proof",
      "Hospital / Immunisation Record"
    ],
    applicationProcedure: [
      "Visit your nearest Anganwadi Centre or Child Development Project Officer (CDPO) office in Karnataka.",
      "Submit the Bhagyalakshmi application form along with the child's birth certificate and BPL ration card."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/bys",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/bys",
    officialWebsite: "https://www.myscheme.gov.in/schemes/bys",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Department of Women & Child Development, Karnataka / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-CHETHANA",
    name: "Chethana Livelihood Rehabilitation Scheme (KSWDC)",
    shortDescription:
      "Rs. 45,000 one-time DBT self-employment grant via KSWDC for vulnerable marginalized women in Karnataka.",
    description:
      "Targeted economic rehabilitation scheme administered by KSWDC offering one-time non-repayable DBT financial incentives and entrepreneurship guidance to marginalized women for micro-enterprise establishment.",
    governmentType: "Karnataka State",
    department: "Karnataka State Women's Development Corporation (KSWDC)",
    category: "women",
    categories: ["women"],
    benefits:
      "One-time non-repayable financial incentive (Rs. 45,000 DBT) plus entrepreneurship training to start self-employment.",
    eligibility: {
      minAge: 18,
      gender: ["female"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Targeted specifically at rehabilitated female sex workers, ex-Devadasis, and transgender beneficiaries registered under KSWDC guidelines."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Karnataka Residence Proof",
      "Aadhaar-linked Bank Account Details",
      "Micro-Enterprise / Income-Generation Plan"
    ],
    applicationProcedure: [
      "Review details at https://kswdc.karnataka.gov.in/17/chethana/en.",
      "Apply offline through the District KSWDC / CDPO office or recognized district community-based partner."
    ],
    applicationMode: "Offline",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://kswdc.karnataka.gov.in/17/chethana/en",
    officialApplyUrl: "",
    sourceUrl: "https://kswdc.karnataka.gov.in/17/chethana/en",
    officialWebsite: "https://kswdc.karnataka.gov.in/17/chethana/en",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Karnataka State Women's Development Corporation (KSWDC)",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-DHANASHREE",
    name: "Dhanashree Scheme (KSWDC)",
    shortDescription:
      "Rs. 45,000 one-time DBT self-employment grant for HIV-positive / affected women in Karnataka.",
    description:
      "Economic rehabilitation initiative implemented by KSWDC supporting HIV-positive and HIV-affected women aged 18–60 in Karnataka to establish sustainable self-employment activities.",
    governmentType: "Karnataka State",
    department: "Karnataka State Women's Development Corporation (KSWDC)",
    category: "women",
    categories: ["women"],
    benefits:
      "One-time financial incentive of Rs. 45,000 via DBT plus business guidance for self-employment.",
    eligibility: {
      minAge: 18,
      maxAge: 60,
      gender: ["female"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Restricted to HIV-positive / HIV-affected women registered with recognized district health/ART/KSWDC channels."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Karnataka Residence Proof",
      "Medical / ART Registration Reference",
      "Aadhaar-linked Bank Account Details"
    ],
    applicationProcedure: [
      "View details at https://kswdc.karnataka.gov.in/15/dhanashree/en.",
      "Submit confidential application through District KSWDC / CDPO / District AIDS Prevention & Control Unit (DAPCU)."
    ],
    applicationMode: "Offline",
    applicationStatus: "not_confirmed",
    officialInfoUrl: "https://kswdc.karnataka.gov.in/15/dhanashree/en",
    officialApplyUrl: "",
    sourceUrl: "https://kswdc.karnataka.gov.in/15/dhanashree/en",
    officialWebsite: "https://kswdc.karnataka.gov.in/15/dhanashree/en",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Karnataka State Women's Development Corporation (KSWDC)",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-WOM-EX-DEVADASI-PENSION",
    name: "Karnataka Ex-Devadasi Monthly Pension Scheme",
    shortDescription:
      "Monthly state DBT pension without income limit for surveyed Ex-Devadasi women aged 45+ in Karnataka.",
    description:
      "Social security monthly pension administered by the Directorate of Social Security and Pensions (transferred from KSWDC) for Ex-Devadasi women aged 45 and above listed in official DWCD surveys.",
    governmentType: "Karnataka State",
    department: "Directorate of Social Security & Pensions (DSSP), Revenue Department",
    category: "women",
    categories: ["women"],
    benefits:
      "Monthly financial pension transferred directly via DBT with no upper income ceiling.",
    eligibility: {
      minAge: 45,
      gender: ["female"],
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Applicant must be included in the 1993-94 or 2007-08 Karnataka DWCD Ex-Devadasi survey list."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Age Proof (45+ Years)",
      "Karnataka Residence Proof",
      "DWCD Survey List Reference (1993-94 or 2007-08)",
      "Aadhaar-linked Bank Passbook"
    ],
    applicationProcedure: [
      "Read official government order & rules at https://dssp.karnataka.gov.in/dssp/Exdevadasi.aspx.",
      "Submit verification application at your local NadaKacheri / Atalji Janasnehi Kendra."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/Exdevadasi.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://dssp.karnataka.gov.in/dssp/Exdevadasi.aspx",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/Exdevadasi.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Directorate of Social Security & Pensions (DSSP), Karnataka",
    verificationStatus: "verified",
    isActive: true
  },

  // ==================== 3. PERSONS WITH DISABILITIES ====================
  {
    schemeId: "KAR-PWD-MAINTENANCE",
    name: "Karnataka Maintenance Allowance for Persons with Disabilities",
    shortDescription:
      "Two-tier state monthly DBT disability pension for Karnataka residents with 40%+ certified disability.",
    description:
      "State monthly disability pension scheme implemented by the Directorate of Social Security and Pensions (Revenue Department) for Karnataka residents with 40% or higher certified disability.",
    governmentType: "Karnataka State",
    department: "Directorate of Social Security & Pensions (DSSP), Revenue Department",
    category: "personsWithDisabilities",
    categories: ["personsWithDisabilities"],
    benefits:
      "Two-tier monthly maintenance pension via DBT: standard monthly allowance for 40%-75% disability and higher tier allowance for above 75% disability.",
    eligibility: {
      minDisabilityPercentage: 40,
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Family income must meet state BPL / social security income limits."
      ]
    },
    requiredDocuments: [
      "Disability Certificate / UDID Card (40%+)",
      "Aadhaar Card & Age Proof",
      "Karnataka Residence / Domicile Proof",
      "Income Certificate / BPL Card",
      "Aadhaar-seeded Bank Passbook"
    ],
    applicationProcedure: [
      "Review scheme rules at https://dssp.karnataka.gov.in/dssp/handicap_scheme.aspx.",
      "Apply online via https://sevasindhu.karnataka.gov.in/ or at NadaKacheri / Tahsildar office.",
      "Track status on https://dssp.karnataka.gov.in/dssp/Beneficiary_Status.aspx."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/handicap_scheme.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://dssp.karnataka.gov.in/dssp/handicap_scheme.aspx",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/handicap_scheme.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Directorate of Social Security & Pensions (DSSP), Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-PWD-IGNDPS",
    name: "Indira Gandhi National Disability Pension Scheme (IGNDPS)",
    shortDescription:
      "Central-cum-state monthly DBT pension for BPL adults aged 18+ with severe (80%+) disability.",
    description:
      "Central-cum-state social security pension under the National Social Assistance Programme (NSAP) for adults from Below Poverty Line (BPL) households living with severe or multiple disabilities (80% or more).",
    governmentType: "Joint",
    department: "Ministry of Rural Development (NSAP) & Karnataka DSSP",
    category: "personsWithDisabilities",
    categories: ["personsWithDisabilities"],
    benefits:
      "Monthly disability pension via DBT (central baseline plus state supplementary share).",
    eligibility: {
      minAge: 18,
      minDisabilityPercentage: 80,
      requiresDisabilityCertificate: true,
      requiresBplCard: true,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Applicant must belong to a Below Poverty Line (BPL) household and have 80% or higher severe/multiple disability."
      ]
    },
    requiredDocuments: [
      "Disability Certificate / UDID Card (80%+)",
      "BPL Ration Card",
      "Aadhaar Card & Age Proof",
      "Residence Proof & Bank Passbook"
    ],
    applicationProcedure: [
      "Check central rules at https://www.myscheme.gov.in/schemes/igndps.",
      "Apply in Karnataka via https://sevasindhu.karnataka.gov.in/ or local NadaKacheri / Revenue office under NSAP / DSSP."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/igndps",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/igndps",
    officialWebsite: "https://www.myscheme.gov.in/schemes/igndps",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "NSAP / Ministry of Rural Development / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-PWD-ADIP",
    name: "ADIP Scheme (Assistance to Disabled Persons for Aids and Appliances)",
    shortDescription:
      "Subsidized assistive aids and mobility appliances (wheelchairs, hearing aids, limbs) via DEPwD / ALIMCO camps.",
    description:
      "Central scheme implemented by DEPwD providing modern, standard assistive aids and mobility appliances (wheelchairs, tricycles, hearing aids, artificial limbs) to eligible persons with disabilities.",
    governmentType: "Central",
    department: "Department of Empowerment of Persons with Disabilities (DEPwD) & ALIMCO",
    category: "personsWithDisabilities",
    categories: ["personsWithDisabilities"],
    benefits:
      "100% subsidy for monthly family income up to Rs. 22,500 (Rs. 2,70,000/year) and 50% subsidy for monthly income between Rs. 22,501 and Rs. 30,000 (Rs. 3,60,000/year).",
    eligibility: {
      maxAnnualIncome: 360000,
      minDisabilityPercentage: 40,
      requiresDisabilityCertificate: true,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Monthly family income must not exceed Rs. 30,000 (Rs. 3,60,000/year) for subsidized assistive devices."
      ]
    },
    requiredDocuments: [
      "UDID Card / 40%+ Disability Certificate",
      "Aadhaar Card",
      "Family Income Certificate",
      "Medical Recommendation / Assessment for Required Aid"
    ],
    applicationProcedure: [
      "Review scheme details at https://www.myscheme.gov.in/schemes/adip.",
      "Attend an ALIMCO / District Disabled Welfare Office (DDWO) assessment & distribution camp with UDID and income certificate."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/adip",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/adip",
    officialWebsite: "https://www.myscheme.gov.in/schemes/adip",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "DEPwD / ALIMCO / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-PWD-UDID",
    name: "Unique Disability ID (UDID) / Swavlamban Card",
    shortDescription:
      "Official national digital Disability Certificate and UDID Card for accessing central & Karnataka PwD benefits.",
    description:
      "Central project by DEPwD issuing a single national digital Disability Certificate and Unique Disability Identity (UDID) Card across Karnataka and India.",
    governmentType: "Central",
    department: "Department of Empowerment of Persons with Disabilities (DEPwD), Govt. of India",
    category: "personsWithDisabilities",
    categories: ["personsWithDisabilities"],
    benefits:
      "Single unified national identity card and digital disability certificate accepted across Karnataka and Central government scholarship, pension, and travel concession portals.",
    eligibility: {
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Available nationwide to persons with disabilities upon medical board evaluation via the Swavlamban portal."
      ]
    },
    requiredDocuments: [
      "Recent Passport Photograph & Signature/Thumb Impression",
      "Address & Identity Proof (Aadhaar Card)",
      "Existing Disability Certificate / Medical Records (if renewing or digitizing)"
    ],
    applicationProcedure: [
      "Apply directly online via the Swavlamban Portal at https://swavlambancard.gov.in/Applyforudid.",
      "Select your Karnataka District Medical Authority / Hospital for assessment and track your UDID card online."
    ],
    applicationMode: "Online",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.swavlambancard.gov.in/",
    officialApplyUrl: "https://swavlambancard.gov.in/Applyforudid",
    sourceUrl: "https://www.swavlambancard.gov.in/",
    officialWebsite: "https://swavlambancard.gov.in/Applyforudid",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Swavlamban UDID Portal, DEPwD, Government of India",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-PWD-NIRAMAYA",
    name: "Niramaya Health Insurance Scheme (The National Trust)",
    shortDescription:
      "Rs. 1,00,000 annual health insurance cover for persons with Autism, Cerebral Palsy, Intellectual or Multiple Disabilities.",
    description:
      "Central health insurance scheme administered by The National Trust providing up to Rs. 1,00,000 reimbursement coverage across OPD, therapies, surgeries, and hospitalization for disabilities covered under the National Trust Act.",
    governmentType: "Central",
    department: "The National Trust, DEPwD, Ministry of Social Justice & Empowerment",
    category: "personsWithDisabilities",
    categories: ["personsWithDisabilities"],
    benefits:
      "Up to Rs. 1,00,000 annual health insurance reimbursement cover covering OPD, diagnostics, therapies, corrective surgeries, and hospitalization.",
    eligibility: {
      requiresDisabilityCertificate: true,
      disabilityTypes: ["intellectual", "multiple"],
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Applies to disabilities covered under the National Trust Act (Autism, Cerebral Palsy, Intellectual Disability, Multiple Disabilities) with UDID card/enrolment and annual renewal."
      ]
    },
    requiredDocuments: [
      "UDID Card / UDID Enrolment Number & Disability Certificate",
      "Aadhaar Card",
      "Address & Bank Account Details"
    ],
    applicationProcedure: [
      "Review scheme criteria at https://www.myscheme.gov.in/schemes/nhis.",
      "Apply through a National Trust Registered Organization (RO) in your Karnataka district or authorized National Trust portal account."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/nhis",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/nhis",
    officialWebsite: "https://www.myscheme.gov.in/schemes/nhis",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "The National Trust / myScheme",
    verificationStatus: "verified",
    isActive: true
  },

  // ==================== 4. SENIOR CITIZENS ====================
  {
    schemeId: "KAR-SEN-SANDHYA-SURAKSHA",
    name: "Karnataka Sandhya Suraksha Yojana (SSY)",
    shortDescription:
      "State monthly DBT pension for low-income Karnataka senior citizens aged 65+ without other pensions.",
    description:
      "Karnataka Government social security pension scheme under the Directorate of Social Security and Pensions (Revenue Department) providing monthly financial assistance to economically vulnerable senior citizens aged 65 and above domiciled in Karnataka.",
    governmentType: "Karnataka State",
    department: "Directorate of Social Security & Pensions (DSSP), Revenue Department",
    category: "seniorCitizens",
    categories: ["seniorCitizens"],
    benefits:
      "Monthly financial pension transferred via Direct Benefit Transfer (DBT) and state senior citizen travel pass concessions.",
    eligibility: {
      minAge: 65,
      maxAnnualIncome: 20000,
      excludesExistingPension: true,
      karnatakaResidencyRequired: true,
      otherConditions: [
        "Combined annual household income of applicant and spouse must fall within state low-income/BPL limit (around Rs. 20,000/year) and bank/fixed deposits must not exceed Rs. 10,000.",
        "Must not be receiving any other government or public pension."
      ]
    },
    requiredDocuments: [
      "Age Proof (Aadhaar Card / Voter ID / Ration Card showing 65+ years)",
      "Karnataka Residence Proof",
      "Income Certificate / Affidavit",
      "Bank / Post Office Passbook (Aadhaar-linked)"
    ],
    applicationProcedure: [
      "Read official DSSP details at https://dssp.karnataka.gov.in/dssp/Sandhya_Suraksha.aspx.",
      "Apply online via https://sevasindhu.karnataka.gov.in/ or offline at NadaKacheri / Atalji Janasnehi Kendra."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/Sandhya_Suraksha.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://dssp.karnataka.gov.in/dssp/Sandhya_Suraksha.aspx",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/Sandhya_Suraksha.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Directorate of Social Security & Pensions (DSSP), Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-SEN-IGNOAPS",
    name: "Indira Gandhi National Old Age Pension Scheme (IGNOAPS)",
    shortDescription:
      "Central-cum-state NSAP monthly DBT pension for BPL senior citizens aged 60+.",
    description:
      "Central-cum-state old-age pension under the National Social Assistance Programme (NSAP) providing monthly financial assistance to destitute senior citizens aged 60+ from Below Poverty Line (BPL) families.",
    governmentType: "Joint",
    department: "Ministry of Rural Development (NSAP) & Karnataka DSSP",
    category: "seniorCitizens",
    categories: ["seniorCitizens"],
    benefits:
      "Monthly financial pension transferred directly via DBT (enhanced monthly rate for beneficiaries aged 80+).",
    eligibility: {
      minAge: 60,
      requiresBplCard: true,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Applicant must belong to a Below Poverty Line (BPL) household and have little or no regular means of subsistence."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Proof of Age (60+ Years)",
      "BPL Ration Card",
      "Residence Proof & Aadhaar-linked Bank Account"
    ],
    applicationProcedure: [
      "Review DSSP Karnataka rules at https://dssp.karnataka.gov.in/dssp/IndiraGandhiPension.aspx.",
      "Apply via https://sevasindhu.karnataka.gov.in/ or local Gram Panchayat / NadaKacheri / Tahsildar office under NSAP."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dssp.karnataka.gov.in/dssp/IndiraGandhiPension.aspx",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/nsap-ignoaps",
    officialWebsite: "https://dssp.karnataka.gov.in/dssp/IndiraGandhiPension.aspx",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "NSAP / Karnataka DSSP / myScheme",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-SEN-RVY",
    name: "Rashtriya Vayoshri Yojana (RVY)",
    shortDescription:
      "Free physical aids & assisted-living devices for BPL / low-income senior citizens via ALIMCO camps.",
    description:
      "Central scheme by the Ministry of Social Justice & Empowerment providing free physical aids and assisted-living devices to BPL / low-income senior citizens suffering from age-related disabilities or infirmities.",
    governmentType: "Central",
    department: "Department of Social Justice & Empowerment & ALIMCO",
    category: "seniorCitizens",
    categories: ["seniorCitizens", "personsWithDisabilities"],
    benefits:
      "Free assisted-living devices (walking sticks, elbow crutches, walkers, tripods, hearing aids, wheelchairs, artificial dentures, spectacles).",
    eligibility: {
      minAge: 60,
      maxAnnualIncome: 180000,
      karnatakaResidencyRequired: false,
      otherConditions: [
        "Applicant must belong to a BPL category or have monthly family income not exceeding Rs. 15,000 (Rs. 1,80,000/year).",
        "Must have age-related disability or infirmity assessed at distribution camp."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & Age Proof (60+ Years)",
      "BPL Card / Income Certificate (<= Rs. 15,000/month)",
      "Medical Assessment at District Camp"
    ],
    applicationProcedure: [
      "Read official guidelines at https://www.dosje.gov.in/schemes-and-services/rashtriya-vayoshri-yojana-rvy/.",
      "Attend ALIMCO / District Social Welfare assessment & distribution camps organized in Karnataka districts (doorstep delivery for 80+)."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.dosje.gov.in/schemes-and-services/rashtriya-vayoshri-yojana-rvy/",
    officialApplyUrl: "",
    sourceUrl: "https://www.dosje.gov.in/schemes-and-services/rashtriya-vayoshri-yojana-rvy/",
    officialWebsite: "https://www.dosje.gov.in/schemes-and-services/rashtriya-vayoshri-yojana-rvy/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "Department of Social Justice & Empowerment, Government of India",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-SEN-VAYA-VANDANA",
    name: "Ayushman Bharat PM-JAY Vaya Vandana (Senior Citizens 70+)",
    shortDescription:
      "Universal free Rs. 5 Lakh/year health insurance cover for all Indian citizens aged 70+ irrespective of income.",
    description:
      "Universal central health insurance coverage under Ayushman Bharat PM-JAY for every senior citizen aged 70 years and above, regardless of socio-economic or income status.",
    governmentType: "Central",
    department: "National Health Authority (NHA), Ministry of Health & Family Welfare",
    category: "seniorCitizens",
    categories: ["seniorCitizens"],
    benefits:
      "Free health insurance cover of up to Rs. 5,00,000 per year for secondary and tertiary care hospitalization (plus additional Rs. 5 Lakh top-up for families already covered under AB PM-JAY).",
    eligibility: {
      minAge: 70,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Universal coverage for all citizens aged 70 years and above irrespective of income."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card (for age verification of 70+ years and e-KYC)"
    ],
    applicationProcedure: [
      "Visit the official NHA Beneficiary Portal at https://beneficiary.nha.gov.in/ or use the Ayushman App.",
      "Complete Aadhaar e-KYC and download your Ayushman Vay Vandana Card."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2082288",
    officialApplyUrl: "https://beneficiary.nha.gov.in/",
    sourceUrl: "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2082288",
    officialWebsite: "https://beneficiary.nha.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "National Health Authority (NHA) / PIB, Government of India",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "KAR-SEN-ID-CARD",
    name: "Karnataka Senior Citizen Identity Card",
    shortDescription:
      "Official Karnataka state ID card for citizens aged 60+ enabling KSRTC/BMTC concessions and priority care.",
    description:
      "Official Karnataka state identity card issued by the Department for the Empowerment of Differently Abled and Senior Citizens (DWDSC) to access state concessions, transport discounts, and medical priority.",
    governmentType: "Karnataka State",
    department: "Department for Empowerment of Differently Abled & Senior Citizens (DWDSC)",
    category: "seniorCitizens",
    categories: ["seniorCitizens"],
    benefits:
      "Official senior citizen recognition for KSRTC/BMTC bus fare concessions, hospital priority, and state welfare verification.",
    eligibility: {
      minAge: 60,
      karnatakaResidencyRequired: true
    },
    requiredDocuments: [
      "Proof of Age (Aadhaar Card, Voter ID, or Birth Certificate)",
      "Karnataka Address / Residence Proof",
      "Passport-size Photograph",
      "Blood Group Report (if requested)"
    ],
    applicationProcedure: [
      "Log in to https://sevasindhu.karnataka.gov.in/ and select Senior Citizen Identity Card under DWDSC services.",
      "Upload age, address, and photo documents and submit online."
    ],
    applicationMode: "Both",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://dwdsc.karnataka.gov.in/",
    officialApplyUrl: "",
    sourceUrl: "https://dwdsc.karnataka.gov.in/",
    officialWebsite: "https://dwdsc.karnataka.gov.in/",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "DWDSC / Seva Sindhu, Government of Karnataka",
    verificationStatus: "verified",
    isActive: true
  },
  {
    schemeId: "CEN-SEN-SCSS",
    name: "Senior Citizens Savings Scheme (SCSS)",
    shortDescription:
      "Government-backed small savings scheme (8.2% p.a. quarterly interest) at India Post & banks for citizens 60+.",
    description:
      "Government of India small savings deposit scheme operated via Post Offices and authorized banks offering regular quarterly interest payouts and Section 80C tax deductions for senior citizens.",
    governmentType: "Central",
    department: "Department of Economic Affairs / India Post & Authorized Banks",
    category: "seniorCitizens",
    categories: ["seniorCitizens"],
    benefits:
      "8.2% p.a. quarterly interest payout on deposits (Rs. 1,000 up to Rs. 30 Lakh) for a 5-year tenure (extendable by 3 years), eligible under Section 80C.",
    eligibility: {
      minAge: 60,
      karnatakaResidencyRequired: false,
      eligibilityNotes: [
        "Individuals aged 60+ qualify (retirees aged 55–60 under superannuation/VRS and retired defence personnel aged 50+ also eligible under specific rules)."
      ]
    },
    requiredDocuments: [
      "Aadhaar Card & PAN Card",
      "Age Proof (60+ Years)",
      "Passport-size Photographs & KYC Form",
      "Savings Account / Cheque at Post Office or Authorized Bank"
    ],
    applicationProcedure: [
      "Review scheme rules at https://www.myscheme.gov.in/schemes/scss.",
      "Visit your nearest Post Office or authorized bank branch to open an SCSS account with KYC and deposit."
    ],
    applicationMode: "Offline",
    applicationStatus: "ongoing",
    officialInfoUrl: "https://www.myscheme.gov.in/schemes/scss",
    officialApplyUrl: "",
    sourceUrl: "https://www.myscheme.gov.in/schemes/scss",
    officialWebsite: "https://www.myscheme.gov.in/schemes/scss",
    applicationDeadline: null,
    lastVerifiedAt: VERIFIED_DATE,
    sourceName: "India Post, Ministry of Communications / Ministry of Finance",
    verificationStatus: "verified",
    isActive: true
  }
];

/**
 * Safely upserts the comprehensive Karnataka & Central scheme dataset without creating duplicates
 * or touching existing DEMO-* records.
 */
async function seedKarnatakaSchemes() {
  let insertedCount = 0;
  let updatedCount = 0;

  try {
    await connectDB();

    for (const schemeData of KARNATAKA_SCHEMES) {
      const result = await Scheme.updateOne(
        { schemeId: schemeData.schemeId },
        { $set: schemeData },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        insertedCount += 1;
      } else if (result.modifiedCount > 0 || result.matchedCount > 0) {
        updatedCount += 1;
      }
    }

    const totalInDb = await Scheme.countDocuments({});
    const verifiedActiveCount = await Scheme.countDocuments({
      verificationStatus: "verified",
      isActive: true
    });
    const inactiveCount = await Scheme.countDocuments({ isActive: false });
    const pendingCount = await Scheme.countDocuments({ verificationStatus: "pending" });

    console.log(
      `Comprehensive scheme seeding completed. Dataset size: ${KARNATAKA_SCHEMES.length}, Inserted: ${insertedCount}, Updated: ${updatedCount}`
    );
    console.log(
      `MongoDB totals -> Total: ${totalInDb}, Verified+Active: ${verifiedActiveCount}, Inactive/Closed: ${inactiveCount}, Pending: ${pendingCount}`
    );
  } catch (error) {
    console.error(`Karnataka scheme seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed.");
    }
  }
}

if (require.main === module) {
  seedKarnatakaSchemes();
}

module.exports = { KARNATAKA_SCHEMES, seedKarnatakaSchemes };
