# Proposal

## Why

People managing diabetes need a simple, reliable way to record glucose readings and understand trends for a selected day or month. Sweety will provide the required end-to-end workflow for the assignment: secure accounts, user-owned readings, validation, and clear reports.

## What Changes

- Add a Node.js/Express API backed by PostgreSQL.
- Add user registration and login with bcrypt-hashed passwords and token-based authentication.
- Add authenticated CRUD operations for glucose readings with the four supported time slots.
- Enforce required value, whole-number range, no-future-date, one-slot-per-day, and four-readings-per-day rules.
- Add daily, month-to-date, and previous-month report calculations with highest, lowest, average, and count values.
- Add a React frontend for authentication, reading management, reports, validation messages, and empty states.
- Add automated backend tests, a demo seed script, environment documentation, setup instructions, and submission notes.
- Keep optional Redis, Docker, doctor-role, background-job, and chart functionality out of the required scope unless the required path is complete.

## Capabilities

### New Capabilities

- `user-auth`: User registration, login, password protection, and authenticated ownership boundaries.
- `glucose-readings`: Creation, retrieval, update, deletion, and validation of user glucose readings.
- `glucose-reports`: Daily, month-to-date, and previous-month summaries and daily reading details.

### Modified Capabilities

- None.

## Impact

- New `server` and `client` application areas, PostgreSQL schema, seed data, and test suites.
- New REST API endpoints for authentication, readings, and reports.
- New runtime dependencies for Express, PostgreSQL/Prisma, bcrypt, JWT, React, and frontend tooling.
- New `.env.example` and README instructions for local setup, database configuration, tests, and demo usage.
