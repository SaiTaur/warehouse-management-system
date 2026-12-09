# AI usage disclosure

AI assistance was used to draft the initial architecture, source scaffolding, UI layout, API serializers/views, setup documentation and a Playwright workflow. The candidate must review and verify every generated artifact before submission.

## Verification required before claiming completion
1. Install Python dependencies, run `python manage.py check`, `python manage.py makemigrations --check`, and migrate a clean SQLite database.
2. Set disposable `EVAL_*` credentials, run `python manage.py seed_demo` twice, and verify no duplicate users, locations, shuttle or daily snapshots.
3. Start the API and UI using the documented commands; manually test each role's permitted and forbidden API actions.
4. Run `npm install`, `npx playwright install chromium`, and `npm test` with a seeded technician account. Preserve the generated full JSON report and actual exit code.
5. Build with `npm run build`, inspect mobile layout, and test API connectivity against the intended hosted deployment.

## Local verification for the runnable application

- Django system checks, migration drift checks, and clean SQLite migrations passed.
- Running `python manage.py seed_demo` twice succeeded. The API tests verify that repeat seeding preserves the expected user, location, shuttle, and snapshot counts.
- `python manage.py test inventory` passed both test cases, covering JWT login, role authorization, pallet validation, stock conflicts, and load/unload persistence.
- `npm run build` passed.
- `npm test` passed the Chromium technician workflow. It exercised loading and unloading and observed both changes from a second browser session at mobile viewport width.

The Playwright scenario requires a seeded local technician account. Hosted connectivity and PostgreSQL behavior still need verification.
