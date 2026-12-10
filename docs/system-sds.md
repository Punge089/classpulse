# ClassPulse — System-Level Software Design Specification

**Version:** 1.4 · **Owner:** Student B (`book6349`) · **Issues:** #3, #33, #87 and #153 · **Date:** 29 Nov 2026 · **Current as-built additions:** §9 (Sprint 2, F-12 slice) and §8.5 (live deployment)
**Scope:** Part C of Deliverable 1, with a separate Lab 5 as-built deployment addendum. The Sprint 1 baseline remains unchanged; the addendum records the later system as integrated on `sprint-2-staging`.

This SDS describes the whole ClassPulse system and marks later-sprint elements as planned. The shared source of truth is [`plan.md`](plan.md), especially §§2.4–2.9 and I-03. The approved product decisions are in [`design.md`](design.md). PR #15 has merged the SR-01 schema, migration, seed, API shell, client shell and test harness into `sprint-1-staging`; authentication and the feature routes are implemented by the subsequent Issues in the plan.

## 1. Architecture

ClassPulse is a same-origin React application backed by a JSON API and PostgreSQL. The React client handles presentation and user-experience validation. The Express API is authoritative for authentication, authorization, all business rules, validation and transactions. PostgreSQL stores identity, session, course, survey and response data and enforces relational integrity and the constraints that can be expressed in SQL.

| Layer | Technology | Responsibility and reason |
|---|---|---|
| Web client | React 18, TypeScript 5.7, React Router 6, Bootstrap 5.3 | Screens, navigation, accessible forms and feedback. This reuses the team's TokTickIT client skills. Client checks improve feedback but never authorize an operation. |
| Development server | Vite 6 | Serves the client on port 5173 and proxies `/api` to Express on port 3000 so development uses the same-origin cookie flow. |
| API | Node.js 22+, Express 4.21, TypeScript 5.7 | JSON endpoints, cookie-session authentication, role and ownership checks, business rules, input validation, transaction boundaries and stable error responses. |
| Data access | Prisma 5.22 | Typed PostgreSQL queries, transactions, schema migrations and seeding. |
| Database | PostgreSQL 16+ | Durable records, foreign keys, unique constraints and the rating-range CHECK constraint. |
| Verification | Vitest 2, Supertest 7, Testing Library, Playwright 1.48 | Unit, API/database and selected browser-journey checks. Tests use the separate `classpulse_test` database. |

The component and environment paths are shown in [`diagrams/architecture.md`](diagrams/architecture.md). In development the browser loads the SPA from Vite and Vite forwards `/api` requests to Express. In production Express serves `client/dist` and the API from the same origin; the browser does not call a separate API host.

## 2. Data model

Sprint 1 uses the following schema from plan §2.4 and `server/prisma/schema.prisma`.

| Model | Fields and constraints | Relationships and invariant |
|---|---|---|
| `User` | `id` PK; `email` unique; `fullName`; `role` (`OWNER` or `RESPONDENT`); `passwordHash`; `isActive` default true; `createdAt` | A user may own courses and surveys, hold sessions, enroll in courses and submit responses. Passwords are never stored as plaintext. |
| `Session` | `id` PK; `tokenHash` unique; `userId` FK; `createdAt`; `expiresAt`; index on `userId` | The raw cookie token is not stored. User deletion cascades to sessions. |
| `Course` | `id` PK; `code` unique; `title`; `ownerId` FK | The owner is the lecturer. A course has enrollments and surveys. |
| `Enrollment` | `id` PK; `courseId` FK; `userId` FK; unique `(courseId, userId)` | This is the source of respondent eligibility. |
| `Survey` | `id` PK; `courseId` FK; `ownerId` FK; `title`; optional `description`; `mode` (`IDENTIFIED`); `status` (`DRAFT`, `PUBLISHED`, `CLOSED`), default `DRAFT`; optional `publishedAt`, `closedAt`; `createdAt`, `updatedAt` | `ownerId` must match the course owner (BR-08); the API checks it. A survey contains questions and responses. |
| `Question` | `id` PK; `surveyId` FK; `position`; `prompt`; `type` (`RATING` or `SINGLE_CHOICE`); `required` default true; unique `(surveyId, position)` | Deleting a survey cascades to its questions. A question has options and answers. |
| `QuestionOption` | `id` PK; `questionId` FK; `position`; `label`; unique `(questionId, position)` | Deleting a question cascades to its options. |
| `Response` | `id` PK; `surveyId` FK; `respondentId` FK; `submittedAt` default now; unique `(surveyId, respondentId)` | Enforces at most one response per respondent per survey, including concurrent attempts (BR-06). |
| `Answer` | `id` PK; `responseId` FK; `questionId` FK; optional `ratingValue` (SQL column `rating_value`); optional `optionId` FK; unique `(responseId, questionId)` | Deleting a response cascades to its answers. `rating_value IS NULL OR rating_value BETWEEN 1 AND 5` is added to the Prisma migration SQL as `answer_rating_range`, because Prisma 5 does not model this CHECK. |

The ER diagram, including the ownership links `Survey.ownerId` and `Response.respondentId`, is [`diagrams/er.md`](diagrams/er.md). Cross-record and type-dependent rules remain API responsibilities: for example, a survey's owner must own its course, a choice answer must refer to an option belonging to its question, and a rating answer must be in range. The database also enforces foreign keys, uniqueness, cascades noted above and the rating CHECK.

### Seed and migration lifecycle

The deterministic seed creates two owners, three respondents, two courses and three enrollments from the §2.4 fixture. It hashes the synthetic `SEED_PASSWORD`; the development seed additionally creates the CLOSED `Week 1 pulse` survey. `seedFixture()` creates the fixture without that development-only survey. Never commit real passwords or copied `.env` files.

For local development, run `npm run prisma:migrate` and `npm run prisma:seed` from `server/`. Use `prisma migrate deploy` against the explicitly configured test database and at deployment; test setup must point only to `classpulse_test`. `migrate dev` is for authoring a development migration, not for production deployment.

Sprint 2/3 additions are planned, not part of this schema: `Survey.closesAt`, `Section`, `ParticipationRecord`, and `AnonymousResponse`. The anonymous response design has **no user foreign key**. Their exact schemas require the corresponding later-sprint contracts.

## 3. User interface and navigation

The Sprint 1 screen inventory comes from plan §2.7. Every screen uses the Pulse tokens and components from §2.9: paper background, navy ink, coral accent, heartbeat-line motif and accessible five-value rating control.

| Route | Role | Purpose |
|---|---|---|
| `/login` | Public | Email/password form and error alert. |
| `/owner` | `OWNER` | Own surveys, course, status, response count and New survey action. |
| `/owner/surveys/new` | `OWNER` | Choose an owned course and enter title, optional description, and RATING or SINGLE_CHOICE questions. |
| `/owner/surveys/:id` | `OWNER` | Survey detail with Publish/Close actions allowed by current status and a summary link. |
| `/owner/surveys/:id/summary` | `OWNER` | Aggregate counts, rating averages/distributions and choice counts; empty state when there are no responses. |
| `/surveys` | `RESPONDENT` | Published surveys from enrolled courses and a Submitted badge when answered. |
| `/surveys/:id` | `RESPONDENT` | Identified-survey notice and answer form. |
| `/responses/:id` | `RESPONDENT` | Submission confirmation, timestamp and the respondent's own answers. |

```mermaid
flowchart TD
    login[Login] --> role{Authenticated role}
    role -->|OWNER| owner[My surveys /owner]
    owner --> create[New survey /owner/surveys/new]
    create --> detail[Survey detail /owner/surveys/:id]
    detail -->|Publish or close; status changes| detail
    detail --> summary[Aggregate summary /owner/surveys/:id/summary]
    role -->|RESPONDENT| list[Published surveys /surveys]
    list --> answer[Identified survey /surveys/:id]
    answer --> confirm[Confirmation /responses/:id]
    login -->|Logout| login
```

Shared states are consistent across forms and lists: show `PulseLine` during fetches; clear empty-state copy for empty lists or summaries; show `ApiClientError.message` in an alert; place field-level `details` below the matching input; disable submit/action buttons while a request is in flight. A failed request leaves the user on the current screen with a recoverable error. The navigation guard improves UX only; the API still checks every request.

## 4. API conventions

Every endpoint is under `/api` and uses JSON. Path IDs are positive decimal integers. The API returns `{ user: { id, email, fullName, role } }` without `passwordHash`; it does not return stack traces. The table below is the Sprint 1 contract from plan §2.5.

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/health` | Public | — | `200 {"status":"ok"}` |
| `POST /api/auth/login` | Public | `{email, password}` | `200 {user}` and `cp_session` cookie |
| `POST /api/auth/logout` | Authenticated | — | `204`; session row deleted and cookie cleared |
| `GET /api/auth/me` | Authenticated | — | `200 {user}` for the current session |
| `GET /api/owner/courses` | Owner | — | `200 {courses:[{id,code,title}]}` for owned courses |
| `GET /api/owner/surveys` | Owner | — | `200 {surveys:[{id,title,status,courseCode,responseCount}]}` for owned surveys |
| `POST /api/owner/surveys` | Owner | `{courseId,title,description?,questions:[...]}` | `201 {survey}` in `DRAFT` |
| `GET /api/owner/surveys/:id` | Owner | — | `200 {survey}` with questions and options |
| `POST /api/owner/surveys/:id/publish` | Owner | — | `200 {survey}` in `PUBLISHED`, with `publishedAt` |
| `POST /api/owner/surveys/:id/close` | Owner | — | `200 {survey}` in `CLOSED`, with `closedAt` |
| `GET /api/owner/surveys/:id/summary` | Owner | — | `200 {summary}` with aggregate results |
| `GET /api/surveys` | Respondent | — | `200 {surveys:[...]}` for published surveys in enrolled courses |
| `GET /api/surveys/:id` | Respondent | — | `200 {survey}` with questions; `404` if not published or not enrolled |
| `POST /api/surveys/:id/responses` | Respondent | `{answers:[...]}` | `201 {response:{id,surveyId,submittedAt}}` |
| `GET /api/responses/:id` | Respondent | — | `200` own response with answers; `404` for another respondent's response |

Protected-route processing order is **401 unauthenticated → 403 wrong role → 404 missing or not owned → business-rule checks → 400 field validation → persistence**. For `POST /api/surveys/:id/responses`, first resolve the numeric survey ID and return 404 if the survey does not exist; then check enrollment (403 `NOT_ELIGIBLE`), survey status (409 `SURVEY_NOT_OPEN` for DRAFT or CLOSED), answer fields (400 `VALIDATION_ERROR`), and only then persist. The respondent detail route remains 404 for an unpublished survey or a respondent who is not enrolled, as specified in §2.5. Use consistent error JSON `{error:{code,message,details?}}`:

| Code | HTTP | Meaning |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Malformed JSON or invalid fields; `details[]` identifies invalid fields. |
| `INVALID_CREDENTIALS` | 401 | Unknown email, wrong password or inactive account; message is the same. |
| `UNAUTHENTICATED` | 401 | Missing, expired or invalid session. |
| `FORBIDDEN` | 403 | Authenticated user has the wrong role for the route. |
| `NOT_ELIGIBLE` | 403 | Respondent is not enrolled in the survey course. |
| `NOT_FOUND` | 404 | Missing, non-numeric ID or resource not owned by the caller. |
| `INVALID_TRANSITION` | 409 | Requested survey status change violates BR-03. |
| `SURVEY_NOT_OPEN` | 409 | Response submitted to a DRAFT or CLOSED survey. |
| `ALREADY_RESPONDED` | 409 | Unique `(surveyId, respondentId)` constraint rejected a duplicate. |

## 5. Role and permission matrix

“Own” is always evaluated on the server from the authenticated identity and stored relationships. The owner sees aggregates only in Sprint 1; the respondent can read only their own response.

| Operation | Anonymous | Respondent | Owner |
|---|---|---|---|
| Login | Public | Public | Public |
| `/me` / logout | Rejected: 401 | Own session | Own session |
| List own courses | 401 | 403 | Own courses only |
| List/create/publish/close survey | 401 | 403 | Own courses/surveys only; otherwise 404 |
| Read own survey detail | 401 | 403 | Own surveys only; otherwise 404 |
| View summary | 401 | 403 | Own surveys only; otherwise 404 |
| List published surveys | 401 | Enrolled courses only | 403 |
| Read published survey detail | 401 | Enrolled + PUBLISHED; otherwise 404 | 403 |
| Submit response | 401 | Existing survey → enrollment 403 → status 409 → fields 400; once | 403 |
| Read a response | 401 | Own response only; otherwise 404 | 403; aggregates only in Sprint 1 |

A hidden frontend control is not authorization; every cell is enforced in `server/src/middleware/auth.ts` plus route handlers and tested.

## 6. Authentication and session flow

1. Login looks up the account and verifies its password with `node:crypto` scrypt using a 16-byte salt. The stored representation is `salt:hash`. Unknown email, wrong password and inactive user all receive the same `401 INVALID_CREDENTIALS` response.
2. After successful verification, the API creates a 32-byte cryptographically random token, sends it only in the `cp_session` HttpOnly, SameSite=Lax cookie, and stores only its SHA-256 hash in `Session.tokenHash`. The raw token is never written to logs or the database.
3. `requireAuth` hashes the presented cookie and looks up a live session; expired, missing, invalid, or belonging to an inactive user sessions receive `401 UNAUTHENTICATED`. The session lookup treats an inactive user as having no valid session, even if that user's session row has not yet expired. It attaches the authenticated `AuthUser` to the request. `requireRole` returns `403 FORBIDDEN` for a role mismatch. Resource lookups apply owner/respondent filters and return 404 for records the caller must not discover.
4. `/api/auth/me` returns the current public user fields. Logout deletes that session row and clears the cookie, so replaying the old cookie fails immediately.

`SESSION_TTL_HOURS` configures the session lifetime (8 hours in Sprint 1). The `cp_session` cookie has `Secure` set when `NODE_ENV=production` and not set in development or test; production must use HTTPS. The client `AuthProvider` requests `/api/auth/me` on load; the client route guard is not a substitute for backend middleware.

## 7. Configuration and deployment

All configuration is supplied through environment variables; `.env` and `.env.test` are local-only and ignored by Git. Commit examples only. Tests must use the separate `classpulse_test` database.

| Variable | Use |
|---|---|
| `DATABASE_URL` | PostgreSQL connection for the selected environment; development and test use different database names. |
| `PORT` | Express listen port; local default is `3000`. |
| `SESSION_TTL_HOURS` | Server-side session lifetime; Sprint 1 is 8 hours. |
| `SEED_PASSWORD` | Synthetic password used by deterministic seeds; never commit its value. |
| `NODE_ENV` | Runtime environment (`development`, `test` or `production`). |

The current local workflow is documented in [`README.md`](../README.md): install locked dependencies, copy `server/.env.example` and `server/.env.test.example`, migrate/seed development, deploy the same migration to the test database, and run the API and Vite client. Keep passwords synthetic and ensure tests cannot reset the development database.

Cloud deployment is planned for Lab 5, outside the Sprint 1 build: one Docker image containing the Express API and `client/dist` on Cloud Run, PostgreSQL on Cloud SQL, credentials in Secret Manager, and images in Artifact Registry. Apply committed migrations with `prisma migrate deploy` at release. Persist state in Cloud SQL; do not rely on a Cloud Run container's local disk. Use HTTPS and the Secure session-cookie setting in production.

## 8. Lab 5 deployment architecture — as built and live

**Status at v1.4 (29 Nov 2026):** this architecture is live. §§8.1–8.3 describe the deployed design. §8.4 keeps the v1.2 evidence status from 12 November as a historical record. The D2 deployment is in §8.5. Final Delivery is documented in §10.


*Historical v1.2 context:* this addendum originally described the Lab 5 implementation integrated on `sprint-2-staging` at `9dae5997636687fa1ee0390bc66785a72262922f`. It does not change the Sprint 1 baseline or its fixed `v1.0.0-sprint1` tag. The release PR [#44](https://github.com/Punge089/classpulse/pull/44) is still a draft to `main`; no public service or live deployment result is claimed here.

### 8.1 Application and container lifecycle

The production Express process serves the built React client from `/app/client/dist` on the same origin as `/api/*`. `/api/health` is a liveness check; `/api/ready` returns ready only after a database query succeeds and otherwise returns a sanitized 503. Client-route fallback is kept separate from API and missing-asset 404 handling. L5-2 adds no schema change, and the web process does not migrate or seed on startup or restart.

The root Node 24 multi-stage image builds the client and API, includes the generated Prisma client, migrations, OpenSSL and the seed runtime dependencies, and runs as the non-root `node` user. Compose starts PostgreSQL 16 with the named `postgres_data` volume and a health check. Its one-shot `migrate` service waits for the database, runs the installed migration command followed by the seed, and receives `SEED_PASSWORD`; the app waits for successful initializer completion and uses the database-backed readiness check.

### 8.2 CI and release paths

The read-only `.github/workflows/ci-docker.yml` runs on pull requests to `sprint-2-staging` and `main`, and through `workflow_call`. Its required job id is `test-and-docker`. It provisions disposable PostgreSQL 16, installs locked dependencies in the root, server and client, generates Prisma, migrates and seeds with synthetic CI values, runs both test suites and builds, then builds the Docker image. Actions are pinned to full commit SHAs and Dependabot checks GitHub Actions weekly. CI has no cloud access.

The release workflow is present on staging through B's reviewed PR #45, merged at `a82f933`. A normal push to `main` runs the reusable CI job, builds and pushes the full-SHA image, resolves its digest, runs migrations, updates Cloud Run by that digest and performs read-only smoke checks. Manual rollback accepts an existing 40-character image SHA and skips the build/migration path. The deploy job uses GitHub OIDC and the `demo` environment; no service-account JSON key is used. The workflow is not active on `main` until the release PR is merged after human setup.

### 8.3 Configuration and secret boundaries

Local examples use placeholders. Compose-only settings include `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD`, `APP_PORT` and `CLASSPULSE_IMAGE`; app settings include `DATABASE_URL`, `PORT`, `SESSION_TTL_HOURS` and `NODE_ENV`. The seed reads `SEED_PASSWORD` only in the one-shot initializer. The client currently reads no `import.meta.env` setting.

The release workflow reads `GCP_PROJECT_ID`, `GCP_REGION`, `WIF_PROVIDER` and `WIF_SERVICE_ACCOUNT` as non-secret `demo` environment identifiers. Human-provided credentials and secret values are not stored in this SDS or Git. Actual project access, resource names/regions, WIF bindings, Secret Manager configuration, the GitHub `demo` environment and main ruleset remain human gates listed in `autopilot/gates.md`.

### 8.4 Evidence status at v1.2 (historical, 12 Nov 2026)

- **C-01 green:** [Actions run 43087862460](https://github.com/Punge089/classpulse/actions/runs/43087862460) passed `test-and-docker` at integration head `27fa76f`, including the Docker image build. At code-tested snapshot `1c3c95f`, the server suite passed 105/105 tests across 14 files, the client passed 1/1, both builds passed, and the clean-clone Docker harness passed 4/4. The C-01 evidence update merged in PR #46 at `9dae599`.
- **Current release-head CI:** main-target run [43183774877](https://github.com/Punge089/classpulse/actions/runs/43183774877) passed at `9dae599`. This is CI evidence, not a deployment.
- **C-03 green:** clean-clone Docker checks 4/4 are recorded against the integrated application snapshot. C-02's failed-required-check demonstration and C-04 public deployment/access evidence remain pending.
- **C-05 pending:** no deployed same-record restart/redeployment/rollback observation is recorded.
- **C-06 offline green, live pending:** the release stubs and mocked HTTP checks passed, but no human-configured main release has deployed a live revision.

The approved `main` release, cloud resources and all live C-02/C-04/C-05/C-06 evidence remain pending. The course section is still unconfirmed (the user said likely 31); do not finalize the PDF filename until confirmed. The final report/PDF, both-student review and human LEB2 submission remain separate Issue #33 deliverables.

### 8.5 Historical D2 deployment (v1.4)

- **Lab 5 acceptance:** C-05 persistence across restart, redeployment and compatible rollback/forward was verified after PRs #57/#63/#66. The approved main release was `1fe3e3b`, with revision `classpulse-00006-6w6` at 100% traffic.
- **D2 candidate:** PR #150 merged `567b4fc`. The release PR CI (run 46153110914) and main-push Deploy (run 46155482624) each passed server 321, client 32 and Chromium 16, with 0 failed and 0 skipped.
- **Image and revision:** the image manifest `sha256:5f95c1a5…f349628` matches the serving revision `classpulse-00009-5fk` at 100% traffic.
- **Migration job:** Cloud Run job `classpulse-migrate` execution `classpulse-migrate-8ft2s` exited 0.
- **Smoke checks:** `/api/health` 200, `/api/ready` 200, `/` 200 and unauthenticated `/api/auth/me` 401.
- **Release path:** reviewed PR into `sprint-2-staging`, reviewed release PR into `main`, the mandatory `test-and-docker` check, then the main-push deploy. Cloud SQL (PostgreSQL) is the only durable store. Secrets stay in Secret Manager and the GitHub `demo` environment. None are in Git.

## 9. Sprint 2 and Sprint 3 as-built additions (v1.4)

The feature contracts (F-06..F-10, F-12) are normative. This section lists the system-level effect of each at the D2 candidate.

**Data model** (all additive migrations; no existing row rewritten):

| Migration | Change | Feature |
|---|---|---|
| `20261125110000_survey_lifecycle_audit` | `Survey.statusVersion`; `SurveyLifecycleEvent` (immutable publish/close/reopen audit) | F-03 Lab 7 |
| `20261128013000_f07_question_types`, `20261128030000_f07_text_and_multi_answers` | `QuestionType` gains `TEXT`, `MULTI_CHOICE`; `Answer.text_value` (≤ 500); `AnswerSelectedOption` | F-07 |
| `20261128120000_scheduled_closing` | nullable `Survey.closesAt` (UTC) | F-08 |
| `20261129000000_section_eligibility` | `CourseSection`, `SurveySection`, nullable `Enrollment.sectionId`, `Response.sectionIdAtSubmission` snapshot | F-10 |

F-06 uses `Survey.updatedAt` as the optimistic draft token and has no migration. F-09 and F-12 read existing rows and add no schema.

**API** (owner routes mounted behind `requireAuth` + `requireRole("OWNER")`, respondent routes behind `RESPONDENT`; ownership failure is 404):

| Route | Purpose | Feature |
|---|---|---|
| `PUT /api/owner/surveys/:id/questions` | Atomic draft question replacement with stale-token check | F-06/F-07 |
| `PUT /api/owner/surveys/:id/schedule` | Set or clear `closesAt` on DRAFT/CLOSED with `expectedUpdatedAt` | F-08 |
| `PUT /api/owner/surveys/:id/sections` | Select same-course sections on a draft | F-10 |
| `POST /api/owner/surveys/:id/reopen`, `GET /api/owner/surveys/:id/lifecycle` | Controlled reopen and paginated audit | F-03 Lab 7 |
| `GET /api/owner/surveys/:id/summary` | Aggregate summary including TEXT answered counts, MULTI_CHOICE option counts and the current-roster `responseRate` | F-05/F-07/F-10 |
| `GET /api/owner/surveys/:id/export.csv` | Identified rating/single-choice CSV, `private, no-store` | F-12 |
| `GET /api/responses/mine`, `GET /api/responses/:id` | Respondent's own history (cursor pagination) and detail | F-09 |
| `POST /api/surveys/:surveyId/responses` | Submission locks the survey row, then enrollment. Checks section eligibility, then server-time availability, then validation | F-04/F-07/F-08/F-10 |

**Concurrency and time:** every lifecycle, schedule, audience and submission write takes the `Survey` row lock first. Deadline and eligibility checks run after the lock, so a request that waited sees committed state (F-08 TEST-188/189/197, F-10 TEST-207).

**UI:** draft question editor, closing-time form (local time and zone shown, stored UTC), section audience selector, current-roster rate on the summary, Download CSV with an identified-data notice, respondent *My responses* list and detail, and the reopen form with lifecycle history.

**Permissions:** the role matrix in §5 still applies. New owner routes follow the same 401 → 403 → 404-before-validation order. New respondent reads are scoped by `respondentId`.

## Version history

| Version | Change | Reason |
|---|---|---|
| 1.5 | Record Final Delivery storage, access and deployment details in §10. | Issue #159 and the accepted Sprint 3 feature contracts. |
| 1.4 | Mark Lab 5 deployment live (§8.5), keep v1.2 evidence as historical, add Sprint 2 / F-12 as-built data, API, UI and concurrency additions (§9), accept the Lab 7 v1.3 revision. | Issue #153 (A with Claude Opus 5.5; B reviews as document owner): bring the SDS in line with the D2 candidate `567b4fc`. |
| 1.3 | Lab 7 controlled reopen and audit design (section below). | Issue #87. Proposed 25 Nov. B C3 recorded and released through #143. |
| 1.2 | Added a Lab 5 as-built deployment architecture, CI/release flow, evidence status and human-gate boundaries while retaining the Sprint 1 baseline. | Issue #33; reflects merged staging head `9dae599`; no live deployment is claimed. |
| 1.1 | Clarified response endpoint check order, inactive-session handling, and production cookie security; split the role matrix by operation and named the PulseLine loading state. | Addressed the review on PR #16 and aligned the SDS with plan §§2.5/2.9 and F-01 §3. |


## Lab 7 system revision v1.3 - Issue #87 (accepted, as built)

*Status at v1.4: B recorded C3 on #87 and the revision was implemented and released through #143. The original proposal text below is preserved unchanged.*


Prepared by A within #87 Files; B remains system-document owner/reviewer. This section revises the current proposed lifecycle design before implementation, while §§1-8 retain historical Sprint 1/Lab 5 context. B C3 pending; not as-built. [Normative feature contract](labs/lab-07/maintenance-contract.md).

- Data (§2): additive Survey.statusVersion default0 and SurveyLifecycleEvent (id, surveyId, actorId, action, from/to status, version, occurredAt, reason, previousClosedAt), unique survey/version and survey/id index. Restrictive audit FKs; no event update/delete API. Existing records/timestamps/answers retained, no invented historic events. Test cleanup deletes audit rows first only in isolated guarded test DB.
- Transactions (§2): publish, close and new reopen conditionally update owned status/version and insert event in one transaction; failure rolls back both. Reopen preserves first publishedAt and captures previous closedAt before clearing it. Legacy CLOSED without publishedAt rejects without repair. Concurrent/stale requests409; no automatic retry.
- UI (§3): owner CLOSED detail gets reason + explicit confirm/cancel, conflict/reload guidance and paginated read-only history. Preserve entered reason on error, identified labeling and original questions/summary.
- API (§4): POST /api/owner/surveys/:id/reopen accepts exactly reason and expectedVersion, returns owner survey DTO plus statusVersion; GET /api/owner/surveys/:id/lifecycle accepts limit1..100(default20)/before cursor, returns scoped events and nextCursor. Owner create/detail/mutation DTO gains statusVersion. Exact fields, order and invalid cases are in contract §§4-6.
- Permissions (§5): both new routes401 without session,403 for RESPONDENT,404 for foreign/missing/malformed id; ownership before body/query validation. Audit response excludes actor emails, credentials, respondents and answers. Original publish/close rules remain on their own endpoints.
- Deployment (§7): additive reviewed migration, preserve historical data, no live seed/reset. Old-code rollback after new audit writes needs frozen lifecycle mutations and explicit review, because old code cannot maintain event completeness. Lab 6 active deployment remains coordinated separately.

Version v1.3 proposed,25 Nov2026,A: introduce controlled reopen/audit impact before tests/code; B approval and actual implementation are pending.

## 10. Final Delivery as built

- **Storage.** Identified responses continue to use the Response and Answer tables. The anonymous path records eligibility and uniqueness with AnonymousParticipation and saves answer content in AnonymousAnswerBatch and its answer tables. No relation joins a participation row to an answer batch. The submission transaction commits both writes together. The aggregate and anonymous CSV use whole-survey results and a threshold of five.
- **Reads.** Authenticated owners can read summaries and CSV for their own surveys. Identified exports include all four answer types. The identified analysis endpoint GET /api/owner/surveys/:id/analysis derives its aggregates and paginated text from one selected historical section population. The respondent can read their own identified response and permitted anonymous participation. The [Sprint 3 contracts](sprints/sprint-3/) specify the response fields and denial cases.
- **Production.** Reviewed PR #179 deployed 92ca03adc87b439ad61c27e42fdd7b5628751124 to Cloud Run from main. [Workflow 48389569765](https://github.com/Punge089/classpulse/actions/runs/48389569765) passed migration, deployment and smoke checks. Console showed classpulse-00011-bhk serving 100% of traffic, with classpulse-migrate-xb4ns reporting one successful task. The AMD64 image digest is sha256:efabcb2a917da7f2c7a24f8a5019fa4af9abea45d4baafa2c6be2401e3b1066b.
- **Durability.** Cloud SQL remains the durable database. The [human-initiated redeploy](https://github.com/Punge089/classpulse/actions/runs/48498267875) rebuilt the same source into classpulse-00012-wkr at 100% traffic. Its image digest is sha256:f9a928d0ebc80c7be39a0ffc72f2938ffdd1aab0df4edd2571e6f8802af9372d. Migration execution classpulse-migrate-4zt5v succeeded with one completed task. [G3 readback](https://github.com/Punge089/classpulse/issues/159#issuecomment-7579191306) passed on revision classpulse-00012-wkr. Synthetic survey #30 retained one response, a rating average of 4.00/5.00 and the same rating buckets and roster rate across the redeploy.
