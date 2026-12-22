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
npm test --prefix client -- --run
npm run build
npm run dev
```

For a clean checkout, run `npm run install:all` first. The migration command is safe to rerun, and the seed command recreates the repeatable demo account and sample readings. The server test suite contains 16 tests; the client suite contains 2 focused interaction tests.

### Docker Compose

Docker Compose starts PostgreSQL, the API, and the Vite client together:

```powershell
docker compose up --build
```

The Compose database is exposed on host port `55432`; the app remains available at `http://localhost:5173`. To stop the stack, run `docker compose down`.

The server uses `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, and `CLIENT_ORIGIN`. The API exposes `POST /api/auth/register` and `POST /api/auth/login`; successful login returns a bearer token. Protected reading/report endpoints require `Authorization: Bearer <token>`.

### Reading API

- `GET /api/readings?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/readings?page=1&limit=20` (optional pagination; `limit` is capped at 100)
- `POST /api/readings` with `{ "date": "2026-10-15", "slot": "AFTER_LUNCH", "value": 120 }`
- `PATCH /api/readings/:id` with any valid reading fields
- `DELETE /api/readings/:id`
- `GET /api/reports/daily?date=YYYY-MM-DD`
- `GET /api/reports/month-to-date?date=YYYY-MM-DD`
- `GET /api/reports/monthly?date=YYYY-MM-DD`

Reading values must be whole numbers from 40 through 600 mg/dl. Dates cannot be in the future, each slot can appear only once per day, and a user can have at most four readings per day. The API returns the assignment messages for missing values, invalid ranges, duplicate slots, daily limits, and future dates.

## Current UI features

- Daily, month-to-date, and previous-month report cards with highest, lowest, average, count, and friendly empty states.
- A month-to-date glucose trend chart with reading points and date labels.
- A custom calendar used by both the dashboard viewing-date control and the Add/Edit Reading modal.
- Calendar markers show which dates contain logged readings, including dates from the loaded reading history.
- Responsive landing page, standalone authentication screen, dashboard navigation, modal CRUD forms, confirmation dialogs, and success/error toasts.

## Submission artifacts

Screenshots are stored in `docs/screenshots/`:

- `sweety-product-walkthrough-collage.png` — labeled 4×3 product walkthrough collage.
- `sweety-product-walkthrough.mp4` — 2-minute 15-second labeled walkthrough video.
- `01-homepage-hero.png`, `02-homepage-dashboard-preview.png`, `03-homepage-features-flow.png` — public landing page sections.
- `04-auth-login.png`, `05-auth-validation-error.png`, `06-auth-registration.png` — authentication states.
- `07-dashboard-overview.png`, `08-daily-log-and-reports.png`, `09-reports-summary.png`, `10-insights-glucose-chart.png` — authenticated dashboard and reporting views.
- `11-add-reading-modal.png`, `12-delete-reading-confirmation.png` — reading CRUD modal states.

### Product walkthrough

![Sweety product walkthrough collage](docs/screenshots/sweety-product-walkthrough-collage.png)

[Watch the 2-minute 15-second walkthrough video](docs/screenshots/sweety-product-walkthrough.mp4)

To regenerate the collage after replacing screenshots, run:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\docs\create-screenshot-collage.ps1
```

To regenerate the walkthrough video, run:

```powershell
npm install --no-save ffmpeg-static
pwsh -NoProfile -ExecutionPolicy Bypass -File .\docs\create-walkthrough-video.ps1
```

For the final 2–3 minute walkthrough, show the same flow in the running app: create an account or use the demo account, add/edit/delete a reading, trigger a validation message, open the marked-date calendar, and scroll to the daily, month-to-date, previous-month reports and glucose chart.

## Demo account

The seed command creates `demo@sweety.local` with password `DemoPass123!` and four sample readings. Seeding is repeatable for that demo account.

## Notes

- Dates are treated as calendar dates (`YYYY-MM-DD`) rather than timestamps so readings do not move across days because of browser time zones.
- The four supported slots are stored as stable enum keys and displayed with the assignment's human-readable labels.
- This assignment uses JWT storage in browser storage for a compact demo. A production version should prefer secure httpOnly cookies, stronger operational secret management, and deployment configuration.
- The chart, custom calendar, pagination, and Docker Compose setup are implemented. With more time I would add Redis report caching, a BullMQ reminder worker, a doctor/patient role, end-to-end browser tests, and deployment documentation.
- The submission walkthrough artifacts are stored under `docs/screenshots/` when captured.
