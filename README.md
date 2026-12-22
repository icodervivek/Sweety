# Sweety - Blood Glucose Tracker

Sweety is a small React + Express + PostgreSQL application for recording up to four blood glucose readings per day and viewing daily and monthly reports.

## Local commands

From the repository root:

```powershell
npm run install:all
npm run dev
```

The API runs on `http://localhost:4000` and the Vite client runs on `http://localhost:5173`.

Copy `.env.example` to `server/.env` (or configure the same variables in your shell), optionally copy `client/.env.example` to `client/.env`, create a PostgreSQL database named `sweety`, then run:

```powershell
npm run db:migrate
npm run db:seed
npm test
npm run dev
```

The server uses `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, and `CLIENT_ORIGIN`. The API exposes `POST /api/auth/register` and `POST /api/auth/login`; successful login returns a bearer token. Protected reading/report endpoints require `Authorization: Bearer <token>`.

### Reading API

- `GET /api/readings?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/readings` with `{ "date": "2026-10-15", "slot": "AFTER_LUNCH", "value": 120 }`
- `PATCH /api/readings/:id` with any valid reading fields
- `DELETE /api/readings/:id`
- `GET /api/reports/daily?date=YYYY-MM-DD`
- `GET /api/reports/month-to-date?date=YYYY-MM-DD`
- `GET /api/reports/monthly?date=YYYY-MM-DD`

Reading values must be whole numbers from 40 through 600 mg/dl. Dates cannot be in the future, each slot can appear only once per day, and a user can have at most four readings per day. The API returns the assignment messages for missing values, invalid ranges, duplicate slots, daily limits, and future dates.

## Demo account

The seed command creates `demo@sweety.local` with password `DemoPass123!` and four sample readings. Seeding is repeatable for that demo account.

## Notes

- Dates are treated as calendar dates (`YYYY-MM-DD`) rather than timestamps so readings do not move across days because of browser time zones.
- The four supported slots are stored as stable enum keys and displayed with the assignment's human-readable labels.
- This assignment uses JWT storage in browser storage for a compact demo. A production version should prefer secure httpOnly cookies, stronger operational secret management, and deployment configuration.
- With more time I would add Docker Compose, pagination, a monthly chart, end-to-end browser tests, and deployment documentation.
