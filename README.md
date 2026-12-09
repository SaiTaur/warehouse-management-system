# StockPilot — Warehouse Management System

Assessment project using a React + TypeScript frontend and a Django REST Framework API.

## Repository layout

- `frontend/` — React and TypeScript warehouse UI and Playwright test.
- `backend/` — Django REST Framework API, database migrations, and demo data.
- `docs/` — architecture decisions, AI-use disclosure and evaluation configuration.

## Local setup

1. Follow the [API setup](backend/README.md) to migrate and seed a local database and start Django.
2. Follow the [frontend setup](frontend/README.md) to install dependencies and open StockPilot.

## Documentation

- [Design decisions](docs/DESIGN.md)
- [AI usage and verification checklist](docs/AI_USAGE.md)

Do not commit real secrets, assessment passwords, or production credentials. Use `.env.example` as a template and keep local environment files untracked.
