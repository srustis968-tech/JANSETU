# JANSETU — Karnataka Government Schemes & Benefits Portal

**Tagline:** Connecting People with Government Benefits.

JANSETU is a centralized, rule-based government schemes discovery, eligibility matching, and deadline alert platform built as a 3-day CSE mini project.

## Beneficiary Categories (Strictly 4)
1. **Students**
2. **Women**
3. **Persons with Disabilities**
4. **Senior Citizens**

## Technology Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (hosted on Vercel)
- **Backend:** Node.js, Express.js (hosted on Render)
- **Database:** MongoDB (Mongoose)
- **Authentication:** Firebase Authentication
- **Languages:** English & Kannada (`EN` / `ಕನ್ನಡ`)

## Folder Structure
```text
JanSetu/
├── .gitignore
├── README.md
├── frontend/
│   ├── index.html                  # Homepage (Phase 1)
│   ├── css/
│   │   ├── variables.css           # Brand palette, typography, spacing tokens
│   │   ├── base.css                # Reset, typography, reusable layout utilities
│   │   └── style.css               # Portal sections, cards, modals, responsive rules
│   ├── js/
│   │   ├── i18n.js                 # English & Kannada translations
│   │   ├── sample-data.js          # Clearly labelled SAMPLE schemes & announcements
│   │   └── main.js                 # Navigation, search, filters, modal, language switch
│   ├── pages/                      # Auth, Profile, User Dashboard, Admin Dashboard (Phase 2+)
│   └── assets/
│       └── images/                 # Official JANSETU logo (jansetu-logo.jpg)
├── backend/                        # Node.js + Express API (Phase 2/3)
│   ├── .env.example
│   ├── server.js
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── controllers/
│   └── services/
│       └── eligibilityEngine.js    # Deterministic rule-based eligibility matching
└── database/                       # MongoDB schemas & sample seeds (Phase 2/3)
    ├── models/
    └── seeds/
```

## Development Phases (3-Day Plan)
- **Phase 1:** Workspace structure, Frontend Foundation & Responsive Homepage (EN/KN, 4 Categories, Sample Scheme Search, Announcements)
- **Phase 2:** Backend & Database Foundation, Firebase Auth, Login/Registration Pages, Category-Specific Profile Management & User Dashboard
- **Phase 3:** Deterministic Rule-Based Eligibility Engine (`Potential Match` / `Needs Verification` / `Not Matched`), Notification & Deadline Alert Centre, Admin Dashboard (Add/Edit/Verify Schemes), and Deployment Config (Vercel & Render)
