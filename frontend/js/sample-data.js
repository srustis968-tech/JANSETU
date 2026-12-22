/**
 * SAMPLE DATA ONLY — FOR PHASE 1 HOMEPAGE DEMONSTRATION
 * ----------------------------------------------------
 * All schemes and announcements below are clearly labelled as SAMPLE entries.
 * Official Karnataka Government scheme rules, deadlines, and verified portal URLs
 * are NOT invented here and will be added & verified via the Admin Dashboard in Phase 3.
 *
 * Strictly supports ONLY the 4 required beneficiary categories:
 * - students
 * - women
 * - pwd (Persons with Disabilities)
 * - senior_citizens (Senior Citizens)
 */

const SAMPLE_SCHEMES = [
  {
    id: "sample-stu-01",
    isSample: true,
    category: "students",
    categoryLabel: { en: "Students", kn: "ವಿದ್ಯಾರ್ಥಿಗಳು" },
    title: {
      en: "[Sample] Post-Matric Academic Assistance Grant",
      kn: "[ಮಾದರಿ] ಮೆಟ್ರಿಕ್ ನಂತರದ ಶೈಕ್ಷಣಿಕ ಸಹಾಯ ಧನ"
    },
    department: {
      en: "Sample Department of Higher Education / Welfare",
      kn: "ಮಾದರಿ ಉನ್ನತ ಶಿಕ್ಷಣ / ಕಲ್ಯಾಣ ಇಲಾಖೆ"
    },
    summary: {
      en: "Sample demonstration entry representing tuition and academic support for eligible Karnataka students pursuing post-matric studies.",
      kn: "ಕರ್ನಾಟಕದಲ್ಲಿ ಮೆಟ್ರಿಕ್ ನಂತರದ ಶಿಕ್ಷಣ ಪಡೆಯುತ್ತಿರುವ ಅರ್ಹ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಶುಲ್ಕ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ನೆರವನ್ನು ಪ್ರತಿನಿಧಿಸುವ ಮಾದರಿ ನಮೂದು."
    },
    deadline: {
      en: "Sample Window: Check Official Portal",
      kn: "ಮಾದರಿ ಅವಧಿ: ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ"
    },
    sampleCriteria: {
      en: [
        "Beneficiary Category: Students (Sample Rule)",
        "Karnataka domicile verification required (Sample Rule)",
        "Income & academic record checks apply (Sample Rule)"
      ],
      kn: [
        "ಫಲಾನುಭವಿ ವರ್ಗ: ವಿದ್ಯಾರ್ಥಿಗಳು (ಮಾದರಿ ನಿಯಮ)",
        "ಕರ್ನಾಟಕ ನಿವಾಸಿ ದೃಢೀಕರಣ ಅಗತ್ಯ (ಮಾದರಿ ನಿಯಮ)",
        "ಆದಾಯ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ದಾಖಲೆ ಪರಿಶೀಲನೆ (ಮಾದರಿ ನಿಯಮ)"
      ]
    },
    sampleDocuments: {
      en: ["Sample ID / Aadhaar Reference", "Sample Academic Marksheet", "Sample Income Certificate"],
      kn: ["ಮಾದರಿ ಗುರುತಿನ ಚೀಟಿ / ಆಧಾರ್ ಉಲ್ಲೇಖ", "ಮಾದರಿ ಅಂಕಪಟ್ಟಿ", "ಮಾದರಿ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ"]
    },
    benefits: {
      en: "[Sample] Illustrative academic fee reimbursement and annual maintenance allowance subject to official scheme guidelines.",
      kn: "[ಮಾದರಿ] ಅಧಿಕೃತ ಯೋಜನೆಯ ಮಾರ್ಗಸೂಚಿಗಳಿಗೆ ಒಳಪಟ್ಟು ಶೈಕ್ಷಣಿಕ ಶುಲ್ಕ ಮರುಪಾವತಿ ಮತ್ತು ವಾರ್ಷಿಕ ನಿರ್ವಹಣಾ ಭತ್ಯೆಯ ಪ್ರದರ್ಶನ ವಿವರ."
    },
    applicationProcedure: {
      en: [
        "Step 1 (Sample): Verify your personal and academic details on your JANSETU profile.",
        "Step 2 (Sample): Gather the required academic marksheet, identity reference, and income certificate.",
        "Step 3 (Sample): Visit the verified official Karnataka State Scholarship Portal once published by the Admin.",
        "Step 4 (Sample): Submit the application online and save the acknowledgement number for tracking."
      ],
      kn: [
        "ಹಂತ 1 (ಮಾದರಿ): ನಿಮ್ಮ JANSETU ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ವೈಯಕ್ತಿಕ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "ಹಂತ 2 (ಮಾದರಿ): ಅಗತ್ಯ ಅಂಕಪಟ್ಟಿ, ಗುರುತಿನ ದಾಖಲೆ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರವನ್ನು ಸಿದ್ಧಪಡಿಸಿ.",
        "ಹಂತ 3 (ಮಾದರಿ): ಅಡ್ಮಿನ್ ಪ್ರಕಟಿಸಿದ ದೃಢೀಕೃತ ಅಧಿಕೃತ ಕರ್ನಾಟಕ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್‌ಗೆ ಭೇಟಿ ನೀಡಿ.",
        "ಹಂತ 4 (ಮಾದರಿ): ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್‌ಗಾಗಿ ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆಯನ್ನು ಉಳಿಸಿ."
      ]
    },
    officialSource: {
      en: "Sample Karnataka Higher Education / Social Welfare Portal (Official URL Pending Verification)",
      kn: "ಮಾದರಿ ಕರ್ನಾಟಕ ಉನ್ನತ ಶಿಕ್ಷಣ / ಸಮಾಜ ಕಲ್ಯಾಣ ಪೋರ್ಟಲ್ (ಅಧಿಕೃತ ಲಿಂಕ್ ಪರಿಶೀಲನೆ ಬಾಕಿ)"
    }
  },
  {
    id: "sample-wom-01",
    isSample: true,
    category: "women",
    categoryLabel: { en: "Women", kn: "ಮಹಿಳೆಯರು" },
    title: {
      en: "[Sample] Women Self-Employment & Livelihood Support",
      kn: "[ಮಾದರಿ] ಮಹಿಳಾ ಸ್ವಯಂ ಉದ್ಯೋಗ ಮತ್ತು ಜೀವನೋಪಾಯ ಬೆಂಬಲ"
    },
    department: {
      en: "Sample Department of Women & Child Development",
      kn: "ಮಾದರಿ ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಇಲಾಖೆ"
    },
    summary: {
      en: "Sample demonstration entry showcasing skill training and micro-enterprise support schemes for women residents.",
      kn: "ಮಹಿಳಾ ನಿವಾಸಿಗಳಿಗೆ ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಸಣ್ಣ ಉದ್ಯಮ ಬೆಂಬಲ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸುವ ಮಾದರಿ ನಮೂದು."
    },
    deadline: {
      en: "Sample Window: Open Rolling Demo",
      kn: "ಮಾದರಿ ಅವಧಿ: ನಿರಂತರ ಮಾದರಿ"
    },
    sampleCriteria: {
      en: [
        "Beneficiary Category: Women (Sample Rule)",
        "Minimum adult age requirement check (Sample Rule)",
        "Household income & residency verification (Sample Rule)"
      ],
      kn: [
        "ಫಲಾನುಭವಿ ವರ್ಗ: ಮಹಿಳೆಯರು (ಮಾದರಿ ನಿಯಮ)",
        "ಕನಿಷ್ಠ ವಯೋಮಿತಿ ಪರಿಶೀಲನೆ (ಮಾದರಿ ನಿಯಮ)",
        "ಕುಟುಂಬದ ಆದಾಯ ಮತ್ತು ನಿವಾಸಿ ದೃಢೀಕರಣ (ಮಾದರಿ ನಿಯಮ)"
      ]
    },
    sampleDocuments: {
      en: ["Sample Identity Proof", "Sample Residence Proof", "Sample Bank Account Details"],
      kn: ["ಮಾದರಿ ಗುರುತಿನ ದಾಖಲೆ", "ಮಾದರಿ ನಿವಾಸಿ ದಾಖಲೆ", "ಮಾದರಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ"]
    },
    benefits: {
      en: "[Sample] Illustrative livelihood skill training, self-employment seed assistance, and welfare support subject to department rules.",
      kn: "[ಮಾದರಿ] ಇಲಾಖೆಯ ನಿಯಮಗಳಿಗೆ ಒಳಪಟ್ಟು ಜೀವನೋಪಾಯ ಕೌಶಲ್ಯ ತರಬೇತಿ, ಸ್ವಯಂ ಉದ್ಯೋಗ ನೆರವು ಮತ್ತು ಕಲ್ಯಾಣ ಬೆಂಬಲದ ಪ್ರದರ್ಶನ ವಿವರ."
    },
    applicationProcedure: {
      en: [
        "Step 1 (Sample): Review your Women beneficiary profile details and income bracket.",
        "Step 2 (Sample): Keep identity, Karnataka residency, and bank details ready for verification.",
        "Step 3 (Sample): Apply through the verified official Karnataka Women & Child Development portal link once approved by Admin.",
        "Step 4 (Sample): Track verification and sanction status on the official government portal."
      ],
      kn: [
        "ಹಂತ 1 (ಮಾದರಿ): ನಿಮ್ಮ ಮಹಿಳಾ ಫಲಾನುಭವಿ ಪ್ರೊಫೈಲ್ ವಿವರಗಳು ಮತ್ತು ಆದಾಯ ಮಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "ಹಂತ 2 (ಮಾದರಿ): ಪರಿಶೀಲನೆಗಾಗಿ ಗುರುತು, ಕರ್ನಾಟಕ ನಿವಾಸಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.",
        "ಹಂತ 3 (ಮಾದರಿ): ಅಡ್ಮಿನ್ ದೃಢೀಕರಿಸಿದ ಅಧಿಕೃತ ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಪೋರ್ಟಲ್ ಲಿಂಕ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "ಹಂತ 4 (ಮಾದರಿ): ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಮಂಜೂರಾತಿ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿ."
      ]
    },
    officialSource: {
      en: "Sample Karnataka Women & Child Development Portal (Official URL Pending Verification)",
      kn: "ಮಾದರಿ ಕರ್ನಾಟಕ ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಪೋರ್ಟಲ್ (ಅಧಿಕೃತ ಲಿಂಕ್ ಪರಿಶೀಲನೆ ಬಾಕಿ)"
    }
  },
  {
    id: "sample-pwd-01",
    isSample: true,
    category: "pwd",
    categoryLabel: { en: "Persons with Disabilities", kn: "ವಿಕಲಚೇತನರು" },
    title: {
      en: "[Sample] Assistive Device & Disability Allowance Scheme",
      kn: "[ಮಾದರಿ] ಸಹಾಯಕ ಸಾಧನ ಮತ್ತು ಅಂಗವಿಕಲ ಭತ್ಯೆ ಯೋಜನೆ"
    },
    department: {
      en: "Sample Department for Empowerment of Differently Abled",
      kn: "ಮಾದರಿ ವಿಕಲಚೇತನರ ಸಬಲೀಕರಣ ಇಲಾಖೆ"
    },
    summary: {
      en: "Sample demonstration entry for monthly welfare allowance and assistive equipment support based on certified disability status.",
      kn: "ಪ್ರಮಾಣೀಕೃತ ಅಂಗವೈಕಲ್ಯದ ಆಧಾರದ ಮೇಲೆ ಮಾಸಿಕ ಭತ್ಯೆ ಮತ್ತು ಸಹಾಯಕ ಸಾಧನ ಬೆಂಬಲವನ್ನು ತೋರಿಸುವ ಮಾದರಿ ನಮೂದು."
    },
    deadline: {
      en: "Sample Window: Check Official Portal",
      kn: "ಮಾದರಿ ಅವಧಿ: ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ"
    },
    sampleCriteria: {
      en: [
        "Beneficiary Category: Persons with Disabilities (Sample Rule)",
        "Valid disability certificate / UDID percentage check (Sample Rule)",
        "Annual income threshold evaluation (Sample Rule)"
      ],
      kn: [
        "ಫಲಾನುಭವಿ ವರ್ಗ: ವಿಕಲಚೇತನರು (ಮಾದರಿ ನಿಯಮ)",
        "ಮಾನ್ಯ ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ / UDID ಶೇಕಡಾವಾರು ಪರಿಶೀಲನೆ (ಮಾದರಿ ನಿಯಮ)",
        "ವಾರ್ಷಿಕ ಆದಾಯ ಮಿತಿ ಮೌಲ್ಯಮಾಪನ (ಮಾದರಿ ನಿಯಮ)"
      ]
    },
    sampleDocuments: {
      en: ["Sample UDID / Disability Certificate", "Sample Identity Proof", "Sample Income Certificate"],
      kn: ["ಮಾದರಿ UDID / ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ", "ಮಾದರಿ ಗುರುತಿನ ದಾಖಲೆ", "ಮಾದರಿ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ"]
    },
    benefits: {
      en: "[Sample] Illustrative monthly disability allowance and assistive mobility/accessibility aid subject to certified disability percentage.",
      kn: "[ಮಾದರಿ] ಪ್ರಮಾಣೀಕೃತ ಅಂಗವೈಕಲ್ಯ ಶೇಕಡಾವಾರು ಆಧಾರದ ಮೇಲೆ ಮಾಸಿಕ ಭತ್ಯೆ ಮತ್ತು ಸಹಾಯಕ ಸಾಧನ ನೆರವಿನ ಪ್ರದರ್ಶನ ವಿವರ."
    },
    applicationProcedure: {
      en: [
        "Step 1 (Sample): Confirm your UDID or State Disability Certificate status in your JANSETU profile.",
        "Step 2 (Sample): Prepare disability certificate, identity proof, and income certificate.",
        "Step 3 (Sample): Submit your application via the verified official Karnataka Seva Sindhu / Welfare portal link.",
        "Step 4 (Sample): Complete any required medical or document verification at the designated centre."
      ],
      kn: [
        "ಹಂತ 1 (ಮಾದರಿ): ನಿಮ್ಮ JANSETU ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ UDID ಅಥವಾ ರಾಜ್ಯ ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ ಸ್ಥಿತಿಯನ್ನು ದೃಢೀಕರಿಸಿ.",
        "ಹಂತ 2 (ಮಾದರಿ): ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ, ಗುರುತಿನ ದಾಖಲೆ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರವನ್ನು ಸಿದ್ಧಪಡಿಸಿ.",
        "ಹಂತ 3 (ಮಾದರಿ): ದೃಢೀಕೃತ ಅಧಿಕೃತ ಕರ್ನಾಟಕ ಸೇವಾ ಸಿಂಧು / ಕಲ್ಯಾಣ ಪೋರ್ಟಲ್ ಲಿಂಕ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "ಹಂತ 4 (ಮಾದರಿ): ನಿಗದಿತ ಕೇಂದ್ರದಲ್ಲಿ ಅಗತ್ಯ ವೈದ್ಯಕೀಯ ಅಥವಾ ದಾಖಲೆ ಪರಿಶೀಲನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ."
      ]
    },
    officialSource: {
      en: "Sample Karnataka Differently Abled Empowerment Portal (Official URL Pending Verification)",
      kn: "ಮಾದರಿ ಕರ್ನಾಟಕ ವಿಕಲಚೇತನರ ಸಬಲೀಕರಣ ಪೋರ್ಟಲ್ (ಅಧಿಕೃತ ಲಿಂಕ್ ಪರಿಶೀಲನೆ ಬಾಕಿ)"
    }
  },
  {
    id: "sample-sen-01",
    isSample: true,
    category: "senior_citizens",
    categoryLabel: { en: "Senior Citizens", kn: "ಹಿರಿಯ ನಾಗರಿಕರು" },
    title: {
      en: "[Sample] Senior Citizen Welfare & Monthly Pension Support",
      kn: "[ಮಾದರಿ] ಹಿರಿಯ ನಾಗರಿಕರ ಕಲ್ಯಾಣ ಮತ್ತು ಮಾಸಿಕ ಪಿಂಚಣಿ ಬೆಂಬಲ"
    },
    department: {
      en: "Sample Directorate of Social Security & Pensions",
      kn: "ಮಾದರಿ ಸಾಮಾಜಿಕ ಭದ್ರತೆ ಮತ್ತು ಪಿಂಚಣಿ ನಿರ್ದೇಶನಾಲಯ"
    },
    summary: {
      en: "Sample demonstration entry illustrating social security pension and healthcare assistance for senior citizens aged 60 and above.",
      kn: "60 ವರ್ಷ ಮತ್ತು ಅದಕ್ಕಿಂತ ಮೇಲ್ಪಟ್ಟ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಸಾಮಾಜಿಕ ಭದ್ರತಾ ಪಿಂಚಣಿ ಮತ್ತು ಆರೋಗ್ಯ ನೆರವನ್ನು ತೋರಿಸುವ ಮಾದರಿ ನಮೂದು."
    },
    deadline: {
      en: "Sample Window: Year-Round Demo",
      kn: "ಮಾದರಿ ಅವಧಿ: ವರ್ಷಪೂರ್ತಿ ಮಾದರಿ"
    },
    sampleCriteria: {
      en: [
        "Beneficiary Category: Senior Citizens (Sample Rule)",
        "Age 60 years or above (Sample Rule)",
        "Karnataka residency & income bracket check (Sample Rule)"
      ],
      kn: [
        "ಫಲಾನುಭವಿ ವರ್ಗ: ಹಿರಿಯ ನಾಗರಿಕರು (ಮಾದರಿ ನಿಯಮ)",
        "ವಯಸ್ಸು 60 ವರ್ಷ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚು (ಮಾದರಿ ನಿಯಮ)",
        "ಕರ್ನಾಟಕ ನಿವಾಸಿ ಮತ್ತು ಆದಾಯ ಮಿತಿ ಪರಿಶೀಲನೆ (ಮಾದರಿ ನಿಯಮ)"
      ]
    },
    sampleDocuments: {
      en: ["Sample Age Proof", "Sample Residence Proof", "Sample Ration / Income Card"],
      kn: ["ಮಾದರಿ ವಯಸ್ಸಿನ ದಾಖಲೆ", "ಮಾದರಿ ನಿವಾಸಿ ದಾಖಲೆ", "ಮಾದರಿ ರೇಷನ್ / ಆದಾಯ ಕಾರ್ಡ್"]
    },
    benefits: {
      en: "[Sample] Illustrative monthly old-age social security pension and senior healthcare assistance subject to official eligibility norms.",
      kn: "[ಮಾದರಿ] ಅಧಿಕೃತ ಅರ್ಹತಾ ನಿಯಮಗಳಿಗೆ ಒಳಪಟ್ಟು ಮಾಸಿಕ ವೃದ್ಧಾಪ್ಯ ಸಾಮಾಜಿಕ ಭದ್ರತಾ ಪಿಂಚಣಿ ಮತ್ತು ಆರೋಗ್ಯ ನೆರವಿನ ಪ್ರದರ್ಶನ ವಿವರ."
    },
    applicationProcedure: {
      en: [
        "Step 1 (Sample): Verify your age (60+ years) and pension status in your JANSETU profile.",
        "Step 2 (Sample): Keep age proof, Karnataka residence proof, and BPL/income card ready.",
        "Step 3 (Sample): Apply through the verified official Karnataka Social Security & Pensions portal once published.",
        "Step 4 (Sample): Retain the acknowledgement slip for verification updates."
      ],
      kn: [
        "ಹಂತ 1 (ಮಾದರಿ): ನಿಮ್ಮ JANSETU ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ವಯಸ್ಸು (60+ ವರ್ಷ) ಮತ್ತು ಪಿಂಚಣಿ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "ಹಂತ 2 (ಮಾದರಿ): ವಯಸ್ಸಿನ ದಾಖಲೆ, ಕರ್ನಾಟಕ ನಿವಾಸಿ ದಾಖಲೆ ಮತ್ತು ಬಿಪಿಎಲ್/ಆದಾಯ ಕಾರ್ಡ್ ಸಿದ್ಧವಾಗಿಡಿ.",
        "ಹಂತ 3 (ಮಾದರಿ): ಪ್ರಕಟವಾದ ದೃಢೀಕೃತ ಅಧಿಕೃತ ಕರ್ನಾಟಕ ಸಾಮಾಜಿಕ ಭದ್ರತೆ ಮತ್ತು ಪಿಂಚಣಿ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "ಹಂತ 4 (ಮಾದರಿ): ಪರಿಶೀಲನೆ ನವೀಕರಣಗಳಿಗಾಗಿ ಸ್ವೀಕೃತಿ ಚೀಟಿಯನ್ನು ಉಳಿಸಿ."
      ]
    },
    officialSource: {
      en: "Sample Karnataka Directorate of Social Security & Pensions Portal (Official URL Pending Verification)",
      kn: "ಮಾದರಿ ಕರ್ನಾಟಕ ಸಾಮಾಜಿಕ ಭದ್ರತೆ ಮತ್ತು ಪಿಂಚಣಿ ನಿರ್ದೇಶನಾಲಯ ಪೋರ್ಟಲ್ (ಅಧಿಕೃತ ಲಿಂಕ್ ಪರಿಶೀಲನೆ ಬಾಕಿ)"
    }
  }
];

const SAMPLE_ANNOUNCEMENTS = [
  {
    id: "ann-sample-1",
    isSample: true,
    categoryLabel: { en: "Students", kn: "ವಿದ್ಯಾರ್ಥಿಗಳು" },
    date: { en: "Sample Notice • Phase 1", kn: "ಮಾದರಿ ಸೂಚನೆ • ಹಂತ 1" },
    title: {
      en: "[Sample] Academic Scholarship Portal Verification Reminder",
      kn: "[ಮಾದರಿ] ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ ಪರಿಶೀಲನಾ ಜ್ಞಾಪನೆ"
    },
    desc: {
      en: "Demonstrates how registered students receive deadline alerts once verified scheme schedules are added by the admin.",
      kn: "ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸಿದ ಯೋಜನಾ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಸೇರಿಸಿದ ನಂತರ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಕೊನೆಯ ದಿನಾಂಕದ ಎಚ್ಚರಿಕೆಗಳು ಹೇಗೆ ತಲುಪುತ್ತವೆ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ."
    }
  },
  {
    id: "ann-sample-2",
    isSample: true,
    categoryLabel: { en: "Persons with Disabilities", kn: "ವಿಕಲಚೇತನರು" },
    date: { en: "Sample Notice • Phase 1", kn: "ಮಾದರಿ ಸೂಚನೆ • ಹಂತ 1" },
    title: {
      en: "[Sample] UDID Document Readiness Checklist",
      kn: "[ಮಾದರಿ] UDID ದಾಖಲೆ ಸಿದ್ಧತಾ ಪಟ್ಟಿ"
    },
    desc: {
      en: "Illustrates document preparation alerts that help users avoid Needs Verification delays during eligibility matching.",
      kn: "ಅರ್ಹತಾ ಹೊಂದಾಣಿಕೆಯ ಸಮಯದಲ್ಲಿ ದಾಖಲೆ ಸಿದ್ಧತಾ ಎಚ್ಚರಿಕೆಗಳು ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ."
    }
  },
  {
    id: "ann-sample-3",
    isSample: true,
    categoryLabel: { en: "Women & Senior Citizens", kn: "ಮಹಿಳೆಯರು ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕರು" },
    date: { en: "Sample Notice • Phase 1", kn: "ಮಾದರಿ ಸೂಚನೆ • ಹಂತ 1" },
    title: {
      en: "[Sample] Bilingual Scheme Alerts Coming in Phase 3",
      kn: "[ಮಾದರಿ] ಹಂತ 3 ರಲ್ಲಿ ದ್ವಿಭಾಷಾ ಯೋಜನಾ ಎಚ್ಚರಿಕೆಗಳು"
    },
    desc: {
      en: "Registered users will see personalized notification feeds and closing-date reminders in both English and Kannada.",
      kn: "ನೋಂದಾಯಿತ ಬಳಕೆದಾರರು ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ ಎರಡರಲ್ಲೂ ವೈಯಕ್ತಿಕ ಸೂಚನೆಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕದ ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಲಿದ್ದಾರೆ."
    }
  }
];
