# AccessAI — AI-Powered Web Accessibility Auditor

A runnable MERN starter application for scanning public websites with Playwright + axe-core, reviewing WCAG-related findings, and generating AI-assisted remediation suggestions with Google Gemini.

## Requirements
- Node.js 20.19+ (or 22.12+)
- npm
- MongoDB (optional for saving scan history; the scanner works without it)
- Google Gemini API key (optional; AI suggestions use a built-in fallback when no key is configured)

## Quick start

1. Extract the ZIP and open a terminal in the `AccessAI` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install the Playwright Chromium browser:
   ```bash
   npx playwright install chromium
   ```
   On Linux servers you may need: `npx playwright install --with-deps chromium`
4. Copy `backend/.env.example` to `backend/.env` and configure values if desired.
5. Start both applications:
   ```bash
   npm run dev
   ```
6. Open the frontend at http://localhost:5173. The API runs at http://localhost:5000.

## Environment configuration

`backend/.env`:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/accessai` (optional)
- `GEMINI_API_KEY=` (optional)
- `GEMINI_MODEL=gemini-2.0-flash`
- `CLIENT_ORIGIN=http://localhost:5173`

If MongoDB is not configured or unavailable, scans still run; scan history is not persisted. If Gemini is not configured, the API returns a rule-based explanation template rather than calling an AI model.

## Features
- URL scanning with Playwright and axe-core.
- Issue summaries by impact and WCAG tags.
- An estimated score based on axe-core violations (not an official WCAG conformance score).
- AI remediation explanations and example code (Gemini when configured).
- Font-size and contrast preview controls.
- Scan history when MongoDB is connected.
- Responsive React dashboard.

## Research and evaluation notes
This is a starter implementation, not a certification tool. Automated scanners cannot detect every accessibility barrier and cannot establish full WCAG conformance. Manual keyboard, screen-reader, content, and user testing remain necessary.

For a defensible before/after experiment:
1. Scan a controlled copy of a test website.
2. Record the original findings and scanner settings.
3. Apply verified fixes to that controlled copy.
4. Re-scan the same pages with the same browser and axe-core configuration.
5. Report raw counts, impact levels, issue categories, and limitations.
6. Do not present example numbers as measured results.

Only scan websites you own or have permission to test. The backend blocks localhost and common private-network targets as a basic SSRF safeguard, but this is not a substitute for production-grade network isolation and security review.

## Project structure
```text
AccessAI/
  frontend/       React + Vite user interface
  backend/        Express API, Playwright scanner, MongoDB model
  README.md
```

## Troubleshooting
- `Executable doesn't exist`: run `npx playwright install chromium`.
- MongoDB connection warning: configure `MONGODB_URI` if you want history; scanning still works without it.
- Gemini errors: check `GEMINI_API_KEY` and model availability; the fallback message is returned for missing configuration.
- Some websites block automation or require login. This version scans publicly reachable pages only.
