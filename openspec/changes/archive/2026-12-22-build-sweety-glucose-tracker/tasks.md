# Tasks

## 1. Project and database foundation

- [x] 1.1 Create root scripts plus `server` and `client` project manifests, baseline lint/test commands, and environment loading; verify both projects install and each starter command is documented.
- [x] 1.2 Configure Prisma/PostgreSQL with `User` and `Reading` models, supported slot values, date-only reading storage, indexes, and the unique user/date/slot constraint; verify migration applies to a fresh database.
- [x] 1.3 Add `.env.example`, database migration instructions, and a seed command that creates a demo account and sample readings; verify seeding is repeatable and the demo login data is documented.

## 2. Authentication API

- [x] 2.1 Implement registration with request validation, bcrypt hashing, unique-email handling, and safe responses; verify tests cover success, plaintext exclusion, and duplicate email.
- [x] 2.2 Implement login with bcrypt verification and signed JWT issuance; verify tests cover success and indistinguishable invalid-credential failures.
- [x] 2.3 Implement authentication middleware and consistent JSON error handling; verify protected requests reject missing/invalid tokens and expose only the authenticated user id internally.
- [x] 2.4 Add authentication API tests and README API/setup notes for registration, login, token configuration, and local execution; verify the documented test command passes.

## 3. Reading API and validation

- [x] 3.1 Implement date, slot, and glucose-value validation with the required messages and a user-scoped reading service; verify unit/API tests cover missing, non-integer, out-of-range, and future-date inputs.
- [x] 3.2 Implement create/list/update/delete reading endpoints with authenticated ownership filtering; verify tests cover successful CRUD and inaccessible/nonexistent records returning not found without data leakage.
- [x] 3.3 Enforce one slot per date and four readings per date through the database constraint and transactional service checks; verify tests cover duplicate slot and fifth-reading errors for both create and update.
- [x] 3.4 Document reading endpoint examples and validation behavior in the README; verify examples use the actual routes and response messages.

## 4. Reports API

- [x] 4.1 Implement date-range derivation for daily, month-to-date, previous-month, and January-to-December rollover using date-only values; verify focused tests assert exact inclusive ranges.
- [x] 4.2 Implement report queries and metrics for min, max, count, and one-decimal average, with daily reading/slot details and friendly empty results; verify tests cover populated, empty, rounding, and rollover cases.
- [x] 4.3 Enforce report ownership filtering and add endpoint tests for all three report routes; verify another user's reading never changes the requesting user's metrics.

## 5. React application

- [x] 5.1 Scaffold the Vite React client, API helper, auth state, route/protected-dashboard flow, and basic accessible styling; verify the client builds and unauthenticated users see the login/register flow.
- [ ] 5.2 Build registration and login forms with loading, success, invalid-credential, and duplicate-email states; verify manual browser flow can create an account and enter the dashboard.
- [ ] 5.3 Build the reading form and list with slot selector, date/value inputs, edit/delete actions, server validation display, and empty state; verify manual browser flow adds, edits, deletes, and displays each required validation message.
- [ ] 5.4 Build selected-date controls and daily, month-to-date, and previous-month report cards with metrics, daily details, and empty states; verify manual browser flow changes dates and shows the correct ranges.
- [x] 5.5 Add frontend tests for the reading form's required client interaction and error rendering if test setup remains within the time budget; verify the configured client test command passes, or record the omission in README Notes.

## 6. Integration and submission readiness

- [ ] 6.1 Run migrations, seed data, server tests, client build/tests, and the complete manual happy path against a local PostgreSQL database; verify all required commands finish successfully.
- [ ] 6.2 Complete README installation, database setup, server/client start, test, seed, API, assumptions, and improvement notes; verify a clean checkout can follow the instructions without undocumented steps.
- [ ] 6.3 Capture screenshots or a 2–3 minute recording showing signup/login, CRUD, validation, and all report types; verify the artifacts are stored or linked as required by the submission.
- [ ] 6.4 Optionally add one low-risk bonus feature, such as pagination or a monthly chart, only if all required checks pass; verify it does not regress the required test suite and document it separately.

## Workflow follow-up

- Review the completed implementation and archive the OpenSpec change after the required checks pass.
