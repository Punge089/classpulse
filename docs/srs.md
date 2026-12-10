# Software Requirements Specification — ClassPulse

**Version 1.3 · 29 Nov 2026 · Author: Punge089 (Student A) · Reviewer: book6349 (Student B)** · see the version history at the end
Course CPE 334, Project Deliverable 1, theme #10 (Review, Feedback, and Survey System).
Source of the registry: `docs/plan.md` §2.2 (IDs are stable and never renumbered).

## 1. Stakeholder problem

A university department collects course feedback with paper forms or general-purpose online forms.
Nobody controls who may answer, so outsiders and repeat submissions distort the numbers; results are
compiled by hand; and students cannot tell whether their name is attached to their answers.
Lecturers need a quick aggregate view of their own courses. Students need a short, trustworthy way to
answer once. The department needs only enrolled students counted, each at most once per survey.

## 2. Chosen context

Course feedback at one department. A lecturer owns one or more courses and creates surveys for them;
students enrolled in a course may answer that course's published surveys. Accounts, courses and
enrolments are synthetic and seeded. Sprint 1 surveys are **identified** (the respondent is stored with
the answers). Anonymous surveys are planned for Sprint 3 with a separate privacy design.

## 3. Actors and responsibilities

| Actor | Role code | Responsibilities | Must not |
|---|---|---|---|
| Survey Owner (lecturer) | `OWNER` | Creates, publishes and closes surveys for courses they own; reads aggregate results of own surveys | Edit another owner's survey; read an individual respondent's answers (Sprint 1) |
| Respondent (student) | `RESPONDENT` | Lists published surveys of enrolled courses; submits one response per survey; reads own response | Create or change surveys; read another student's response; answer twice |
| System | — | Seeds demo data; creates and expires sessions; enforces every rule on the server | — |

Out of scope as actors: department administrator, teaching assistant, external parties.

## 4. Scope and explicit exclusions

**In scope (whole product):** login/logout; survey authoring and lifecycle; response submission with
eligibility and duplicate prevention; aggregate analysis; later: more question types, scheduled closing,
section eligibility, anonymous mode, CSV export, filters.

**Excluded:** self-registration, password recovery, email verification, single sign-on, multiple roles per
account, user administration screens, grading or identity verification of students, notifications,
payment or any external API, real student data.

## 5. Functional requirements

| ID | Requirement | Sprint |
|---|---|---|
| FR-01 | A user logs in with email + password, sees their name and role, and logs out. | 1 |
| FR-02 | An owner creates a draft survey (title, optional description, 1–20 questions) for a course they own. | 1 |
| FR-03 | Questions are `RATING` (integer 1–5) or `SINGLE_CHOICE` (2–6 options); each is required by default. | 1 |
| FR-04 | An owner publishes a draft survey. | 1 |
| FR-05 | An owner closes a published survey. | 1 |
| FR-06 | A respondent lists published surveys of their enrolled courses and sees which they already answered. | 1 |
| FR-07 | A respondent submits a response and sees a confirmation with the submission time. | 1 |
| FR-08 | An owner views an aggregate summary of an own survey (count, rating average + distribution, choice counts). | 1 |
| FR-09 | An owner lists own surveys with status and response count. | 1 |
| FR-10 | An owner edits or deletes questions of a draft survey. | 2 |
| FR-11 | Additional question types: `TEXT` (≤ 500 chars) and `MULTI_CHOICE`. | 2 |
| FR-12 | An owner sets an optional closing time; the survey stops accepting responses after it. | 2 |
| FR-13 | A respondent views their own past responses. | 2 |
| FR-14 | An owner limits eligibility to selected course sections. | 2 |
| FR-15 | An owner views response rate (responses ÷ eligible respondents). | 2 |
| FR-16 | An owner creates an anonymous survey; respondents are told before answering. | 3 |
| FR-17 | An owner exports responses as CSV (identified: with respondent; anonymous: without). | 3 |
| FR-18 | An owner filters the summary by section and reads text answers. | 3 |
| FR-19 | An owner reopens an own closed survey with a reason and current lifecycle version and reads durable lifecycle history; historical responses are preserved. Accepted change #87 (B C3), released through #143 and present in the D2 candidate `567b4fc`. | Lab 7 |

**Observable behaviour of Sprint 1 requirements**

- **FR-01** — Valid email + password → the app shows `Full name · ROLE` in the navbar; Logout returns to the login page and the old session no longer works.
- **FR-02** — Owner submits the new-survey form for an own course → survey appears in the owner's list with status Draft and its questions in order.
- **FR-03** — A rating question accepts only 1–5; a single-choice question shows 2–6 options and accepts exactly one of them.
- **FR-04** — Owner presses Publish on a draft → status becomes Published and the survey appears for enrolled students.
- **FR-05** — Owner presses Close on a published survey → status becomes Closed and students can no longer submit.
- **FR-06** — A student sees only published surveys of courses they are enrolled in, with a Submitted badge on those already answered.
- **FR-07** — Valid submission → confirmation page with the submission time and the student's own answers.
- **FR-08** — Owner opens a survey's summary → response count, per-rating average and distribution, per-option counts (zero-count options shown).
- **FR-09** — Owner's list shows only own surveys with status, course code and number of responses.

## 6. Business rules

| ID | Rule | Sprint |
|---|---|---|
| BR-01 | Only `DRAFT` surveys may have questions added, changed or removed. | 2 |
| BR-02 | A survey has 1–20 questions; prompt 1–300 chars; a `SINGLE_CHOICE` question has 2–6 distinct, non-empty options (≤ 100 chars); a `RATING` question has no options. Title 1–120 chars, description ≤ 1000. | 1 |
| BR-03 | Original Sprint 1: DRAFT -> PUBLISHED (publish), PUBLISHED -> CLOSED (close). Accepted Lab 7 change #87 additionally permits CLOSED -> PUBLISHED through explicit owner reopen with reason/current lifecycle version; publish on CLOSED still rejects. See BR-15. | 1 + Lab 7 |
| BR-04 | Responses are accepted only while the survey is `PUBLISHED`. | 1 |
| BR-05 | Only respondents enrolled in the survey's course may respond. | 1 |
| BR-06 | At most one response per respondent per survey, including simultaneous attempts. | 1 |
| BR-07 | A response answers every required question exactly once; a rating is an integer 1–5; a choice is an option of that question; answers to questions not in the survey are rejected. | 1 |
| BR-08 | An owner may create and manage surveys only for courses they own. | 1 |
| BR-09 | A submitted response cannot be edited or deleted by the respondent. | 1 |
| BR-10 | Identified surveys are labelled "Identified" before answering; identifiable responses are never labelled anonymous. | 1 |
| BR-11 | Closing time, if set, must be in the future when publishing or reopening; a response at or after it is rejected, using server time sampled after the survey row lock (F-08 v1.2 with Lab 7 reopen, #130). | 2 |
| BR-12 | `TEXT` answers ≤ 500 chars; `MULTI_CHOICE` answers pick 1…n distinct options of that question. | 2 |
| BR-13 | Anonymous mode: no stored link between a respondent and their answers; participation is recorded separately; mode cannot change after publish. | 3 |
| BR-14 | Aggregate results of an anonymous survey are hidden until it has ≥ 5 responses. | 3 |
| BR-15 | Explicit reopen requires a trimmed 10-300 UTF-16-unit reason and matching lifecycle version. Every new publish/close/reopen transition atomically increments that version and appends an immutable event; failure leaves state/history unchanged. No fake historical backfill. Proposed #87. | Lab 7 / D2 |

Clarification of BR-07: a question marked `required: false` may be left unanswered; no `Answer` row is stored for it.

## 7. Non-functional requirements

| ID | Requirement and measurable target | Verification | Sprint |
|---|---|---|---|
| NFR-01 | Passwords stored only as scrypt hashes; no plaintext anywhere in DB or logs. | DB/unit test TEST-06 (stored hash) and API test TEST-57 (no password or session token in the server's console output during login, failed login, `/me` and logout) | 1 |
| NFR-02 | 100 % of protected endpoints return 401 with no private data when unauthenticated. | Table-driven API test TEST-07 | 1 |
| NFR-03 | 100 % of protected operations in the role/permission matrix have at least one passing negative API test (wrong role and, where records are owned, wrong owner). | API tests TEST-18, 19, 30, 31, 36 + matrix-to-test check in `test-results.md` | 1 |
| NFR-04 | Session expires after `SESSION_TTL_HOURS` (8 h); logout invalidates it server-side immediately. | API tests TEST-04, TEST-05 | 1 |
| NFR-05 | Saved surveys/responses survive an application restart (and, from Lab 5, redeployment). | Sprint 1: DEMO-1 restart check; Lab 5: redeploy check | 1 / Lab 5 |
| NFR-06 | Summary endpoint responds in ≤ 500 ms (p95 of 20 calls) for a survey with 500 responses, local machine. | Measurement script | 3 |
| NFR-07 | 3/3 Sprint 1 forms (login, new survey, answer survey) show a message for each invalid field, and 3/3 lists (owner surveys, respondent surveys, summary) show loading, empty and error states. | Sprint 1: E2E (TEST-08, 21, 32) + manual checklist in `test-results.md`; Sprint 3: all screens | 1 / 3 |
| NFR-08 | In anonymous mode no API response or export can relate a respondent to their answers. | API + DB tests | 3 |
| NFR-09 | All configuration via environment variables; no secrets in Git or client bundle. | Review checklist in PR template + `git grep` check in I-11 | 1 |
| NFR-10 | Usable at 375 px width (no horizontal scroll on core screens). | Playwright mobile viewport | 3 |

## 8. Assumptions

| ID | Assumption |
|---|---|
| A-01 | Each course has exactly one owner (lecturer). |
| A-02 | A student may be enrolled in several courses; enrolments are seeded, not managed in the product. |
| A-03 | All accounts are seeded; email addresses are synthetic (`@classpulse.test`). |
| A-04 | One language (English) and one time zone (server local time) are used throughout. |
| A-05 | A survey belongs to a whole course; sections are introduced in Sprint 2 (FR-14). |

## 9. Decisions

| ID | Decision | Reason |
|---|---|---|
| D-01 | Context is university course feedback. | Clear eligibility rule (enrolment) and easy synthetic data. |
| D-02 | Sprint 1 surveys are identified only. | Anonymous mode needs identity/answer separation that must be specified and tested; the theme allows it later. Identifiable responses are never labelled anonymous (BR-10). |
| D-03 | Owners see aggregates only in Sprint 1. | Smallest slice; raw access is decided with export (FR-17) in Sprint 3. |
| D-04 | One response per respondent per survey (BR-06); a submitted response cannot be edited or deleted (BR-09). | Keeps counts trustworthy. The two rules are enforced differently: BR-06 by a database unique constraint on (survey, respondent), which also stops simultaneous attempts; BR-09 by the API exposing no update or delete route for responses. |
| D-05 | Wrong role → 403; a record the caller does not own → 404. | A 404 does not reveal that another owner's survey or another student's response exists. |
| D-06 | Opaque session token in an httpOnly cookie, hash stored in a `Session` table. | Logout can invalidate immediately (NFR-04); no token in client code. |
| D-07 | Ratings are integers 1–5. | Simple, comparable averages and distributions. |
| D-08 | Original Sprint 1 made CLOSED terminal. Accepted Lab 7 change #87 allows explicit controlled reopen, never a return to DRAFT. | Changed need: extend collection after a class interruption without cloning or losing answers; retain reasons and audit. B recorded C3 on #87; released through #143. Per the supplied course announcement, no individual instructor/TA approval is required ([record](labs/lab-07/assignment-changes.md)). |
| D-09 | F-12 CSV export ships first as an identified-only slice (rating and single-choice), independent of F-11. Anonymous export (no respondent columns) remains dependent on F-11. | Delivers a tested Sprint 3 workflow without weakening BR-13/NFR-08. The identified notice keeps BR-10. Recorded in the F-12 contract on #138 and reviewed by B on PR #139. |

## 10. Open questions and their resolution

| ID | Question | Resolution |
|---|---|---|
| Q-01 | Can owners see raw identified answers? | Not in Sprint 1 (D-03). From the F-12 slice, an owner can export the raw answers of their own identified surveys as CSV, with a visible identified-data notice (FR-17, D-09). The summary still shows aggregates only. |
| Q-02 | May a respondent edit a submitted response? | No (BR-09, D-04). |
| Q-03 | Is anonymity needed in Sprint 1? | No. Allowed later by the course specification; planned as F-11 in Sprint 3. |
| Q-04 | What happens to an optional question left blank? | No answer row is stored (clarification under BR-07). |

## 11. Version history

| Version | Date | Change and reason |
|---|---|---|
| 1.0 | 6 Nov 2026 | Initial SRS. |
| 1.1 | 6 Nov 2026 | After the review of PR #12 by book6349: D-04 no longer attributes both BR-06 and BR-09 to one database constraint (BR-06 is the unique constraint, BR-09 is the API exposing no write route); NFR-01's verification now includes TEST-57, which checks that no plaintext password or session token reaches the server's logs. |
| 1.2 | 25 Nov 2026 | Issue #87, A: revise BR-03/D-08 and add FR-19/BR-15 before tests/code for controlled reopening. Proposed on this date. B C3 was later recorded on #87 and the change released through #143. The old terminal behavior is retained in tag/history. Detailed AC-100..111/TEST-100..114 in [Lab 7 contract](labs/lab-07/maintenance-contract.md). |
| 1.4 | 10 Dec 2026 | Issue #159, A: record released Sprint 3 behavior and remaining final acceptance checks in §13. Requirements and approved changes retain their IDs. |
| 1.3 | 29 Nov 2026 | Issue #153, A with Claude Opus 5.5: record the current product at the D2 candidate. FR-19/BR-15/BR-03/D-08 are accepted and released. BR-11 now states the F-08 v1.2 reopen and post-lock time rules. D-09 records the identified-only F-12 slice. Q-01 is resolved for identified export. §12 adds current delivery status. No ID is renumbered and no requirement is removed. |

## 12. Historical delivery status (D2 candidate `567b4fc`, 29 November 2026)

| Requirements | Feature | Status |
|---|---|---|
| FR-01..09, BR-02..10, NFR-01..05, NFR-09 | SR-01, F-01, F-03..F-05 | Delivered in Sprint 1 (`v1.0.0-sprint1`) and regression-tested on the candidate |
| FR-10, BR-01 | F-06 | Delivered in Sprint 2 |
| FR-11, BR-12 | F-07 | Delivered in Sprint 2 |
| FR-12, BR-11 | F-08 | Delivered in Sprint 2 |
| FR-13 | F-09 | Delivered in Sprint 2 |
| FR-14, FR-15 | F-10 | Delivered in Sprint 2 |
| FR-19, BR-15, BR-03 revision | F-03 (Lab 7 #87) | Delivered (Lab 7 release #143) |
| FR-17 | F-12 | Partial: identified rating/single-choice export delivered. TEXT/MULTI_CHOICE and anonymous export remain |
| FR-16, BR-13, BR-14, NFR-08 | F-11 | Contract proposed (#141), not implemented |
| FR-18 | F-13 | Contract proposed (#125), not implemented |
| NFR-06, NFR-07, NFR-10 | F-14 | Contract proposed (#99). Sprint 1 NFR-07 checks pass. One 500-response baseline measured, the rest not run |

Per-AC and per-test results are in [traceability.md](traceability.md).

## 13. Final Delivery status, 10 December 2026

The deployed [main release](https://github.com/Punge089/classpulse/actions/runs/48389569765) at 92ca03adc87b439ad61c27e42fdd7b5628751124 delivers FR-16 through FR-18. The Sprint 1–2 requirements and the Lab 7 reopening extension remain in scope.

- FR-16, BR-13, BR-14 and NFR-08. Identified mode is the default. Anonymous mode records participation separately from answers, keeps only the permitted participation view in respondent history, and releases whole-survey aggregates when five eligible respondents have submitted.
- FR-17 and D-09. The identified-only slice was the initial delivery. The final F-12 release supports rating, single-choice, multiple-choice and text in owned identified CSV exports. Anonymous exports include whole-survey aggregates after the same submission threshold.
- FR-18. Owners can filter identified aggregates by recorded section at submission and page through text answers for the selected population. Historical responses with no section are visible under All and Unassigned. The analysis route is limited to identified surveys.
- NFR-06, NFR-07 and NFR-10. F-14 adds the measured performance check, applicable screen states and responsive regression checks. [Traceability](traceability.md#final-delivery-verification) records the measured scope.
- NFR-05. [G3 readback](https://github.com/Punge089/classpulse/issues/159#issuecomment-7579191306) passed on revision classpulse-00012-wkr. Synthetic survey #30 retained one response, a rating average of 4.00/5.00 and the same rating buckets and roster rate across the redeploy.
