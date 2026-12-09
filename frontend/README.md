# StockPilot — Warehouse Management UI

React 18 + TypeScript + Vite. Use Node.js 22.12+ on the Node 22 release line, or Node.js 24.

## Local run
```bash
npm ci
# Set VITE_API_BASE_URL=http://127.0.0.1:8000/api in your shell or .env.local
npm start
```
Set `HOST` / `PORT` for the Vite development server. Use `VITE_API_BASE_URL` for an API URL including `/api`. The fallback appends `/api` to `API_BASE_URL`. Follow the [API setup](../backend/README.md) before signing in.

## Tests
```bash
npx playwright install chromium
# Set EVAL_TECHNICIAN_USERNAME and EVAL_TECHNICIAN_PASSWORD for a seeded local account.
npm test
```
Playwright uses `UI_BASE_URL` or `BASE_URL`, Chromium, and emits a full JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` (default `test-results/results.json`). Start the seeded API and UI before running the test. The test signs in as a technician, loads a pallet, and unloads it.

## Demo users
`demo_admin`, `demo_auditor`, `demo_technician`. Passwords are supplied privately in the assessment form and must never be committed.

## Known limitations
- Shuttle values are intended as seeded read-only synthetic telemetry; no hardware integration or animation.
- Seven daily chart points are reproducible synthetic snapshots, not a live transaction-derived audit history.
- Backend permissions must remain authoritative; frontend role navigation is presentation only.
- Hosting and persistent database must be configured by the candidate. Do not use ephemeral disk for hosted SQLite.
