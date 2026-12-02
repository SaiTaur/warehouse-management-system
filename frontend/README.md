# StockPilot — Warehouse Management UI

React 18 + TypeScript + Vite. Node.js 20+ recommended.

## Local run
```bash
npm install
# Set VITE_API_BASE_URL=http://127.0.0.1:8000/api in your shell or .env.local
npm start
```
Set `HOST` / `PORT` for the Vite development server. Frontend API URL uses `VITE_API_BASE_URL`, with `API_BASE_URL` as the Vite config fallback. API setup, migration and demo seeding are intended to be documented in the backend README.

## Tests
```bash
npx playwright install chromium
# Set EVAL_TECHNICIAN_USERNAME and EVAL_TECHNICIAN_PASSWORD for a seeded local account.
npm test
```
Playwright uses `UI_BASE_URL` or `BASE_URL`, Chromium, and emits a full JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` (default `test-results/results.json`). The evaluator starts servers; this config deliberately does not start another server. The primary E2E scenario is intended to sign in as a technician and perform a pallet load. Run after the API is ready and seeded.

## Demo users
`demo_admin`, `demo_auditor`, `demo_technician`. Passwords are supplied privately in the assessment form and must never be committed.

## Known limitations
- Shuttle values are intended as seeded read-only synthetic telemetry; no hardware integration or animation.
- Seven daily chart points are reproducible synthetic snapshots, not a live transaction-derived audit history.
- Backend permissions must remain authoritative; frontend role navigation is presentation only.
- Hosting and persistent database must be configured by the candidate. Do not use ephemeral disk for hosted SQLite.
