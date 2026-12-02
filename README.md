# StockPilot — Warehouse Management System

Assessment project using a React + TypeScript frontend and a Django REST Framework API.

## Repository layout

- `frontend/` — Vite, React and TypeScript project configuration and UI documentation.
- `backend/` — reserved for the Django REST Framework API.
- `docs/` — architecture decisions, AI-use disclosure and evaluation configuration.

## Current handoff status

The files supplied so far include frontend configuration and documentation. The actual frontend source directory (`frontend/src/`), Playwright test files, and Django backend source/dependency files were not present in the supplied file set when this repository was organized. Add those before treating the application as runnable or complete.

## Frontend

See [frontend README](frontend/README.md). Requires Node.js 20+.

## Backend

The intended backend is Django REST Framework with JWT authentication and a database configured through `DATABASE_URL`. Backend source files and setup instructions still need to be added.

## Documentation

- [Design decisions](docs/DESIGN.md)
- [AI usage and verification checklist](docs/AI_USAGE.md)

Do not commit real secrets, assessment passwords, or production credentials. Use `.env.example` as a template and keep local environment files untracked.
