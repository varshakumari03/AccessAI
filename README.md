# AccessAI – AI-Powered Web Accessibility Auditor

AccessAI is an AI-powered web accessibility auditing platform that helps developers identify accessibility issues on public websites and understand how to fix them.

It combines automated accessibility testing with AI-assisted remediation guidance to make websites more inclusive and accessible.

## Dashboard Preview

![AccessAI Dashboard](screenshots/dashboard.png)

## Problem Statement

Many websites contain accessibility barriers that make navigation difficult for people with disabilities. Developers often struggle to identify these issues and understand how to resolve them.

AccessAI aims to simplify this process by automatically detecting accessibility violations and providing understandable recommendations.

## Key Features

- **Website Accessibility Scanning:** Scan public website URLs using Playwright and axe-core.
- **Accessibility Score:** View an estimated accessibility score based on detected violations.
- **Issue Detection:** Identify critical, serious, moderate, and minor accessibility issues.
- **AI-Powered Recommendations:** Get explanations and suggested fixes using Google Gemini.
- **Before/After Comparison:** Compare scan results after applying accessibility improvements.
- **Adaptive Preview:** Experiment with font-size and contrast settings.
- **Scan History:** View previous scans when MongoDB is connected.
- **Responsive Dashboard:** User-friendly interface for accessibility analysis.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Accessibility Testing | Playwright, axe-core |
| AI Integration | Google Gemini API |
| Version Control | Git, GitHub |

## System Architecture

1. User enters a public website URL.
2. React frontend sends the URL to the Express backend.
3. Backend validates the URL for basic security checks.
4. Playwright loads the website.
5. axe-core detects accessibility violations.
6. Backend processes and returns the scan results.
7. Gemini generates AI-assisted explanations and recommendations when configured.
8. Frontend displays the accessibility report and suggestions.

## Project Structure

```text
AccessAI/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── ai.js
│   │   ├── scanner.js
│   │   └── urlSafety.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── screenshots/
│   └── dashboard.png
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB (optional)
- Google Gemini API key (optional)

### 1. Clone the repository

```bash
git clone https://github.com/varshakumari03/AccessAI.git
cd AccessAI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright browser

```bash
npx playwright install chromium
```

### 4. Configure environment variables

Create `backend/.env` and configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/accessai
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=your_supported_model
CLIENT_ORIGIN=http://localhost:5173
```

Keep API keys private. Never commit `.env` to GitHub.

### 5. Start the application

```bash
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Research and Evaluation

AccessAI can be evaluated through controlled before-and-after accessibility testing.

A possible evaluation process:

1. Select websites or controlled test pages.
2. Run an initial accessibility scan.
3. Record detected violations and their severity.
4. Apply verified accessibility fixes.
5. Run the scan again under the same conditions.
6. Compare violation counts and severity changes.

Actual improvements should be reported only after conducting and documenting the experiments.

## Limitations

- Automated accessibility testing cannot identify every accessibility barrier.
- Manual keyboard and screen-reader testing is still necessary.
- The estimated score is not an official WCAG compliance score.
- Only publicly reachable pages are supported in the current version.
- AI recommendations should be reviewed and tested before implementation.

## Future Enhancements

- Detailed WCAG compliance reporting.
- Automated accessibility regression testing.
- More advanced AI-generated code suggestions.
- Support for multi-page website audits.
- Research-based accessibility improvement analytics.

## Author

**Varsha Kumari**

GitHub: [@varshakumari03](https://github.com/varshakumari03)

---

*AccessAI – Making the Web More Accessible, One Scan at a Time.*