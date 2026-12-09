# StockPilot API

Requires Python 3.11 or newer. From this directory, create and activate a virtual environment, then run `python -m pip install -r requirements.txt`.

For local development, set `DJANGO_DEBUG=1` and export disposable passwords in `EVAL_ADMIN_PASSWORD`, `EVAL_AUDITOR_PASSWORD`, and `EVAL_TECHNICIAN_PASSWORD`. The default usernames are `demo_admin`, `demo_auditor`, and `demo_technician`. You can override each with the corresponding `EVAL_*_USERNAME`. Re-running the seeder preserves existing demo passwords and pallet data.

```sh
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

Open the frontend in a separate terminal. Django admin is at `/admin/` and uses its own sign-in. Create users there and assign warehouse roles using User Profiles. Warehouse administrators with Django superuser access can manage these records.

Run `python manage.py test inventory` for API coverage. SQLite is the local default. For hosting, set `DATABASE_URL` for PostgreSQL, `DJANGO_SECRET_KEY` to a persistent secret, and configure comma-separated `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`. Serve Django admin's static files through the hosting stack and use HTTPS.
