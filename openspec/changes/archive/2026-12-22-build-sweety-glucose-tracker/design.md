# Design

## Context

This is a greenfield repository with no existing application structure. The assignment requires a small full-stack app that can be run locally with PostgreSQL and demonstrated quickly. The behavior contracts are defined in the three capability specs in this change.

## Goals / Non-Goals

**Goals:**

- Deliver a clear, maintainable vertical slice from browser form to PostgreSQL.
- Enforce ownership and duplicate-reading rules in the API and database, not only in the UI.
- Keep calendar-date behavior deterministic and easy to test.
- Make local setup, seed data, and test execution straightforward for a reviewer.

**Non-Goals:**

- No clinical advice, alerts, medical interpretation, or integration with devices.
- No refresh-token rotation, social login, doctor role, Redis, queues, or deployment infrastructure.
- No charting or pagination until the required workflows are complete.

## Decisions

### Monorepo layout

Use `server/` and `client/` as separate Node projects with a root README and `.env.example`. This keeps API and browser concerns understandable for a fresher-level submission while allowing each side to run and test independently.

### API and persistence

Use Express with Prisma and PostgreSQL. Prisma provides a readable schema, migrations, typed database access, and a seed entry point without requiring handwritten SQL for normal CRUD. The core tables are:

- `User`: id, name, unique email, password hash, created timestamp.
- `Reading`: id, user id, date-only value, slot enum/string, integer glucose value, created/updated timestamps.

Add a database unique constraint on `(userId, date, slot)`. The service layer performs a count check inside a transaction before create/update, and maps unique/count conflicts to the specified user-facing messages. A date-only field and `YYYY-MM-DD` API values avoid timezone shifts from JavaScript timestamps.

### Authentication and ownership

Hash passwords with bcrypt. On successful login, issue a signed JWT containing the user id and a modest expiry configured by environment variable. An Express middleware verifies the token and places only the authenticated user id on the request. Every reading query includes that id; controllers never accept a user id from the browser.

Use consistent JSON errors such as `{ "message": "..." }`, with 400 for validation, 401 for missing/invalid authentication, 404 for inaccessible records, and 409 for duplicate email or slot conflicts.

### REST surface

Implement the following minimal endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/readings?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/readings`
- `PATCH /api/readings/:id`
- `DELETE /api/readings/:id`
- `GET /api/reports/daily?date=YYYY-MM-DD`
- `GET /api/reports/month-to-date?date=YYYY-MM-DD`
- `GET /api/reports/monthly?date=YYYY-MM-DD`

Report services derive inclusive start/end dates from the selected date, query only the authenticated user, and calculate min, max, count, and average. Empty ranges return zero/null metrics plus an explicit empty indicator rather than an error. Daily reports additionally return the readings with slot labels.

### Frontend flow

Use React with Vite and a small component structure: auth screens, an authenticated dashboard, reading form, reading list, report cards, and a date selector. Store the token in browser storage for this assignment and attach it to API requests through one client helper. Display server validation messages verbatim where they are intended for users, disable submit while saving, and refresh the relevant list/report after mutations.

The dashboard defaults to today, provides add/edit/delete actions, and shows the three report cards for the selected date. Empty reports and an empty reading list use friendly explanatory text. The UI will not duplicate business rules as its only enforcement; it may provide early feedback for usability.

### Testing strategy

Use Vitest and Supertest against a test PostgreSQL database or an isolated configured database. Cover password hashing and login, authentication failures, ownership isolation, all required reading validation rules, CRUD, report date ranges, rounding, and empty reports. Keep frontend testing minimal unless time remains; manual verification of the main UI flow is documented for the submission recording.

### Documentation and seed

Provide `.env.example` for database URL, JWT secret, token expiry, API port, and client API base URL. The seed script creates a demo user with a documented password and several readings across the current/nearby dates, using the same service-safe constraints. README instructions cover PostgreSQL creation, migrations, seeding, server/client startup, tests, and assumptions.

## Risks / Trade-offs

- [Risk] Browser local storage is vulnerable if the page has an XSS flaw -> Keep the UI dependency set small, avoid unsafe HTML, and document httpOnly cookies as a production improvement.
- [Risk] A test database may be unavailable to a reviewer -> Make the database URL explicit, provide migration/seed commands, and fail with a clear setup message.
- [Risk] Concurrent creates could both pass an application count check -> Use the unique slot constraint and a transaction; the four-per-day rule is additionally checked in the transaction and tested at the API boundary.
- [Risk] Date parsing can shift values across time zones -> Treat input as date-only strings and compare calendar dates in the database/application timezone, never convert reading dates to UTC instants.
- [Trade-off] JWT in local storage is simpler for a short assignment but less secure than httpOnly cookies -> Limit the design to the assignment scope and record the improvement in README Notes.

## Migration Plan

For a new repository, install dependencies, configure PostgreSQL, run Prisma migrations, and run the seed script. To roll back locally, stop the services and remove the local database/schema; no existing production data migration is required.

## Open Questions

None that affect the specified behavior or task breakdown. Optional enhancements can be evaluated only after the required path is working.
