# D2 verification gap closure — Issue #153

Author A/Punge089, assisted by Claude Opus 5.5. Reviewer B/book6349. Base `sprint-2-staging` 1c355fe, whose tree equals the assessed D2 main merge `567b4fc` (tree `0c0e49e`).

## Why

The independent audit of the D2 review PDF found contract-planned checks with no named executed case on the candidate. F-08: TEST-183, 185, 187, 189, 190, 191, 192, 194, 196, 197, 198. F-10: TEST-207, 209. This change adds those checks. It does not change application source, schema, migrations, workflows or deployment.

These are verification tests for behavior that was already implemented and reviewed, so no RED phase was expected. Every new case passed against the unchanged implementation on its first complete run. The only failures during authoring came from three mistakes in the new test code, all fixed before the recorded runs: a lazy Prisma raw query that never started, and two reads of the Prisma-ignored `Enrollment.sectionId` field. None of them involved application behavior.

## Added checks

| Test | AC | Level / file | What it asserts |
| --- | --- | --- | --- |
| TEST-183 | AC-182 | API/DB `server/tests/api/scheduledClosing.test.ts` | Schedule route: 401 anonymous, 403 respondent, 404 foreign/missing/malformed id. A foreign owner with an invalid body still gets the identical 404. PUBLISHED schedule change returns 409 INVALID_TRANSITION. No survey payload in any denial, rows and audit unchanged. |
| TEST-185 | AC-184 | unit `server/tests/unit/surveySchedule.test.ts` | Pure availability for DRAFT/PUBLISHED/CLOSED at t-1, t, t+1 and a null deadline. Only PUBLISHED with a null or future deadline accepts, with deterministic NOT_PUBLISHED/DEADLINE/MANUAL reasons. Update tokens advance by at least 1 ms. |
| TEST-187 | AC-185 | API/DB | Before the deadline only the enrolled published survey is listed (foreign-course and draft surveys are not). At the deadline: list empty, detail 404, stale form 409 SURVEY_NOT_OPEN. Own history list/detail and the owner aggregate are byte-identical to before. |
| TEST-189 | AC-186, AC-187 | API/DB | Simultaneous duplicate submits give 201 and 409 ALREADY_RESPONDED with one stored response. With a held row lock and both requests observed waiting: close-first rejects the queued submit (409, no rows), and submit-first commits, then close succeeds with the response retained. |
| TEST-190 | AC-187 | API/DB | Expired PUBLISHED: manual close 200, past-deadline reopen 409 CLOSING_TIME_PASSED with no change, clear deadline, reopen 200. The original respondent gets 409 ALREADY_RESPONDED, a new eligible respondent gets 201, the first answer is retained, and the CLOSE/REOPEN audit and history API both show 2 events. |
| TEST-191 | AC-188 | migration manual `evidence/sprint-2/F-08/test-191-*` | Applied the four earlier migrations to an empty disposable database and inserted synthetic old rows (3 users, 1 course, 2 enrollments, 3 surveys in three states, 3 questions, 2 options, 3 responses, 5 answers, 1 audit event). Then applied `20261128120000_scheduled_closing`. All other tables are identical, survey rows are identical except the new column, and `closesAt` is null on every old row. |
| TEST-192 | AC-188 | client `client/tests/scheduledClosing.test.tsx` | Asia/Bangkok input `2030-11-29T06:30` is sent as `2030-11-28T23:30:00.000Z`, is displayed after save and persists after remount. Clear sends null, and cancel restores without a request. 400 field error, network error and 409 stale keep the input. Pending disables controls with no duplicate request, and there is no automatic resubmit. A respondent's expired-form 409 shows once and locks Submit. Also passed with `TZ=UTC` and `TZ=America/New_York`. |
| TEST-194 | AC-189 | regression | The full suites below on this branch head. |
| TEST-196 | AC-181, AC-186 | API/DB | With the clock frozen at one millisecond: schedule, publish, close and reopen each produce strictly increasing `updatedAt`, versions +1/+2/+3 and `occurredAt` equal to the frozen time. The old schedule token is rejected 409 STALE_SURVEY with no change. |
| TEST-197 | AC-181, AC-183, AC-186 | API/DB | Lock-queued winners. Schedule-first: reopen 200 with the committed new deadline and one REOPEN event. Reopen-first: queued schedule 409 STALE_SURVEY, and a fresh token on PUBLISHED gets 409 INVALID_TRANSITION, final state and audit unchanged. |
| TEST-198 | AC-183, AC-187 | API/DB | Survey with a prior response: deadline reopen denial leaves the full snapshot (schedule, timestamps, version, questions, answers, audit) identical. A synthetic trigger failing the audit insert gives 500 INTERNAL_ERROR with an identical snapshot. The trigger is dropped in `finally`. |
| TEST-207 | AC-204, AC-206 | API/DB `server/tests/api/sectionEligibility.test.ts` | Enrollment row lock with both requests observed waiting. Move-first: submission 403 NOT_ELIGIBLE, no response. Admission-first: 201 with `sectionIdAtSubmission` Alpha, then the move to Beta commits, and the saved detail stays readable. A resubmit is refused. |
| TEST-209 | AC-205 | API/DB `server/tests/api/sectionEligibility.test.ts` | A separate transaction locks Enrollment and moves the responding student. PostgreSQL confirms the summary has already read Survey and is blocked on the rate read by that exact mover. The move commits before the roster read continues. The in-flight summary still reports the old pair (1/2, 50%), a fresh summary reports the new pair (0/1, 0%), and the empty roster reports 0/0 with `percent` null. The historical response count stays 1. |

## Executed results on the branch head

Disposable PostgreSQL 18.4 on loopback port 56452 with trust authentication. Synthetic `@classpulse.test` accounts and a generated synthetic seed password. Values are not recorded.

| Suite | Command | Passed | Failed | Skipped |
| --- | --- | --- | --- | --- |
| Server (Vitest) | `cd server && npx vitest run --reporter=json` | 332 | 0 | 0 |
| Client (Vitest) | `cd client && npx vitest run --reporter=json` | 36 | 0 | 0 |
| Browser (Playwright, Chromium) | `CI=1 npx playwright test --reporter=json` after `prisma migrate deploy` and `prisma:seed` on a fresh `classpulse_test` | 16 | 0 | 0 |
| TEST-191 rehearsal | `python -I evidence/sprint-2/F-08/test-191-rehearsal.py <repo> <json>` | passed | — | — |

Server and client counts rose from 321/32 on `567b4fc` by exactly the 11 server and 4 client cases above. The F-08/F-10 files were also run three consecutive times, with 23/23 passing each time. CI on the PR head is the authoritative exact-head check.

The first server run used a scratch working directory and showed 8 failures. All 8 were path-resolution failures in tests that read `prisma/`, `.env.example` or the CLI relative to `server/`. Rerunning from `server/` passed 332/332. This is reported for completeness. No test was changed between those runs.

## TEST-209 follow-up after B's review

B found that the test at `deb9e8d` did not commit the change while the summary was using its original snapshot. From `server/` in a detached copy with a freshly migrated disposable PostgreSQL database, `npm test -- tests/api/sectionEligibility.test.ts` passed all 8 tests with zero failures or skips. The earlier working-directory attempt stopped in fixture setup because an existing `.env.test` overrode the selected database and the lifecycle table was absent. The detached copy had no such override.

For a negative control, the same command ran after temporarily substituting Read Committed for the summary transaction's Repeatable Read in the detached copy. Seven tests passed and only TEST-209 failed, with zero skips. The blocked summary returned the newly committed 0/1 (0%) instead of its original 1/2 (50%). The route was restored immediately, and no application source change is part of this PR.
