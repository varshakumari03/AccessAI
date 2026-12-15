# AccessAI – AI-Powered Web Accessibility Auditor

AccessAI is an AI-powered web accessibility auditing platform that helps developers identify accessibility issues on websites and understand how to fix them.

It scans webpages using Playwright and axe-core, generates accessibility insights, and provides AI-powered recommendations using Google Gemini.

## Live Demo

- **Frontend:** https://accessai-frontend-tau.vercel.app/
- **Backend:** https://accessai-backend-r1q2.onrender.com/

## Features

- **Website Accessibility Scanning:** Scan public website URLs.
- **Automated Issue Detection:** Detect accessibility violations using axe-core.
- **Accessibility Score:** Get an estimated accessibility score.
- **Issue Severity:** View critical, serious, moderate, and minor issues.
- **AI Fix Assistant:** Get explanations and suggested fixes using Google Gemini.
- **Fallback Recommendations:** Built-in recommendations when Gemini is unavailable.
- **Multiple AI Models:** Primary and backup Gemini model support.
- **Scan History:** Store and revisit previous scans using MongoDB.
- **Issue Verification:** Re-scan websites to check accessibility improvements.

## Tech Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Playwright | Browser automation |
| axe-core | Accessibility testing |
| Google Gemini API | AI recommendations |
| Render | Backend deployment |
| Vercel | Frontend deployment |

## How It Works

1. User enters a public website URL.
2. Backend validates the URL.
3. Playwright opens the webpage.
4. axe-core analyzes accessibility issues.
5. AccessAI generates an estimated accessibility score.
6. Gemini explains detected issues and suggests fixes.
7. Scan results are stored in MongoDB.
8. Users can revisit previous scans through Recent Scans.

## Project Structure

```text
AccessAI/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── ai.js
│   │   ├── scanner.js
│   │   └── urlSafety.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/varshakumari03/AccessAI.git
cd AccessAI
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
CLIENT_ORIGIN=http://localhost:5173
```

Never commit your `.env` file or expose API keys.

### 4. Start backend

```bash
npm start
```

Use the start script defined in `backend/package.json`. If unavailable, use:

```bash
node server.js
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start frontend

```bash
npm run dev
```

Open the local Vite URL displayed in the terminal.

## Future Improvements

- Automated accessibility fix suggestions.
- Before-and-after accessibility comparison.
- PDF audit report generation.
- Improved WCAG guideline mapping.
- User authentication and personalized dashboards.
- More detailed accessibility analytics.

## Important Note

AccessAI provides automated accessibility testing and AI-generated guidance. Its scores are estimates and do not represent official WCAG certification. Manual accessibility testing is still necessary.

## Author

**AccessAI – An AI-powered web accessibility auditing project.**