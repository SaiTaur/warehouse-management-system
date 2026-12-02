# AI usage disclosure

AI assistance was used to draft the initial architecture, source scaffolding, UI layout, API serializers/views, setup documentation and a Playwright workflow. The candidate must review and verify every generated artifact before submission.

## Verification required before claiming completion
1. Install Python dependencies, run `python manage.py check`, `python manage.py makemigrations --check`, and migrate a clean SQLite database.
2. Set disposable `EVAL_*` credentials, run `python manage.py seed_demo` twice, and verify no duplicate users, locations, shuttle or daily snapshots.
3. Start the API and UI using the documented commands; manually test each role's permitted and forbidden API actions.
4. Run `npm install`, `npx playwright install chromium`, and `npm test` with a seeded technician account. Preserve the generated full JSON report and actual exit code.
5. Build with `npm run build`, inspect mobile layout, and test API connectivity against the intended hosted deployment.

No passing test, deployment, public repository or live URL is claimed by the supplied source package. The Playwright test skips unless a local technician password is provided. Correct any failures found during the above checks and update this document with actual commands, outcomes and known gaps. Do not represent planned checks as completed checks.
