# Feature inventory — ClassPulse

**Version 1.2 · 29 Nov 2026 · Author: Punge089 · Reviewer: book6349** · current status in the table below; version history at the end

Stable IDs. `SR-xx` is a system responsibility, `F-xx` a user-facing feature. `F-02` is intentionally unused;
the number is left empty so existing IDs never change.

| ID | Feature / responsibility | Requirements | Depends on | Sprint |
|---|---|---|---|---|
| SR-01 | Persistence foundation: schema, migrations, seed, test DB | NFR-05, NFR-09 | — | 1 |
| F-01 | Authentication, session and access control | FR-01, NFR-01, NFR-02, NFR-03, NFR-04 | SR-01 | 1 |
| F-03 | Survey authoring and lifecycle | FR-02, FR-03, FR-04, FR-05, FR-09, BR-02, BR-03, BR-08 | F-01 | 1 |
| F-04 | Response submission | FR-06, FR-07, BR-04, BR-05, BR-06, BR-07, BR-09, BR-10 | F-01, SR-01 (F-03 only for the UI journey) | 1 |
| F-05 | Aggregate summary | FR-08 | F-01, SR-01 | 1 |
| F-06 | Draft editing | FR-10, BR-01 | F-03 | 2 |
| F-07 | Extended question types | FR-11, BR-12 | F-03, F-04, F-05 | 2 |
| F-08 | Scheduled closing | FR-12, BR-11 | F-03, F-04 | 2 |
| F-09 | My responses | FR-13 | F-04 | 2 |
| F-10 | Eligibility by section + response rate | FR-14, FR-15 | F-04, F-05 | 2 |
| F-11 | Anonymous mode | FR-16, BR-13, BR-14, NFR-08 | F-04, F-05 | 3 |
| F-12 | CSV export | FR-17 | F-05, F-11 | 3 |
| F-13 | Analysis filters + text answers | FR-18 | F-07, F-10 | 3 |
| F-14 | Hardening: performance, responsive UI, error handling | NFR-06, NFR-07, NFR-10 | all | 3 |

## Feature descriptions

- **SR-01 Persistence foundation: schema, migrations, seed, test DB** (1) — Project skeleton, PostgreSQL schema with constraints, migration and reproducible seed, test database and harness, visual theme. Not a user-facing feature but every feature depends on it.
- **F-01 Authentication, session and access control** (1) — Email + password login, logout, current-user lookup, cookie session with expiry, role middleware. Protects every other endpoint (401 unauthenticated, 403 wrong role).
- **F-03 Survey authoring and lifecycle** (1) — Owner creates a draft survey with rating and single-choice questions for an owned course, publishes and closes it, and lists own surveys. Owns the status-transition rule.
- **F-04 Response submission** (1) — Respondent lists published surveys of enrolled courses, submits one validated response, and reads own response. Owns eligibility, duplicate and open-status rules.
- **F-05 Aggregate summary** (1) — Owner reads an aggregate summary: response count, rating average and distribution, option counts. Never returns respondent identity.
- **F-06 Draft editing** (2) — Owner edits or deletes questions while a survey is still a draft.
- **F-07 Extended question types** (2) — Adds text and multi-choice question types to authoring, answering and the summary.
- **F-08 Scheduled closing** (2) — Optional closing time; responses after it are rejected.
- **F-09 My responses** (2) — Respondent views own past responses.
- **F-10 Eligibility by section + response rate** (2) — Eligibility limited to selected course sections; owner sees the response rate.
- **F-11 Anonymous mode** (3) — Anonymous surveys with identity/answer separation, a minimum of 5 responses before results show, and a notice before answering.
- **F-12 CSV export** (3) — CSV export of responses (with respondent for identified surveys, without for anonymous).
- **F-13 Analysis filters + text answers** (3) — Summary filters by section and reading of text answers.
- **F-14 Hardening: performance, responsive UI, error handling** (3) — Hardening: performance target, usability states on all screens, 375 px layout.

## Dependency notes

- F-03, F-04 and F-05 need F-01 (login) and SR-01 (schema). F-04 and F-05 can be built and unit/API-tested
  without F-03, because tests create surveys directly in the database; only the full UI journey needs F-03.
- F-07 touches authoring, answering and the summary, so it follows F-03, F-04 and F-05.
- F-11 (anonymous) needs F-07 types and the Sprint 3 privacy design. F-12's **anonymous** export needs F-11. Revision v1.2 (D-09): the identified F-12 slice does not depend on F-11 and shipped first.


## Lab 7 F-03 maintenance extension (proposed v1.1, 25 November 2026)

Issue #87 adds FR-19/BR-15 and revises BR-03 within existing F-03, preserving its stable ID and original Sprint 1 scope/history. Controlled reopening changes the formerly terminal CLOSED state through a separate owner-only operation with reason, optimistic lifecycle version and atomic audit; original publish-on-CLOSED rejection stays. This is not F-06 draft editing or a replacement for F-06..F-10. [Complete contract/impact/AC/STS](labs/lab-07/maintenance-contract.md). State at v1.1 (25 Nov): contract proposed, before tests/code. Current state (v1.2): B C3 recorded, implemented and released through #143, and included in the D2 candidate. Version 1.1 reason: record the changed collection need before implementation. The v1.0 inventory remains the historical baseline.

## Historical status (D2 candidate `567b4fc`, 29 November 2026)

| ID | Status | Contract / delivery | Verification at the candidate |
|---|---|---|---|
| SR-01, F-01, F-03, F-04, F-05 | Delivered (Sprint 1) | `v1.0.0-sprint1` / `d4bad74` | Sprint 1 suite re-run in candidate CI and replay. J1 journey |
| F-03 Lab 7 extension | Delivered | #87 → #143 | TEST-100..114 in candidate CI |
| F-06 | Delivered (Sprint 2) | #90 → PR #93 → #150 | AC-120..128 |
| F-07 | Delivered (Sprint 2) | #134 → PR #137 → #150 | AC-140..151 |
| F-08 | Delivered (Sprint 2) | #96 → PR #97 → #150. Remaining verification cases added in #153 | AC-180..189 |
| F-09 | Delivered (Sprint 2) | #88 → PR #119 → #150 | AC-160..179 |
| F-10 | Delivered (Sprint 2) | #135 → PR #136 → #150. TEST-207/209 added in #153 | AC-200..209 |
| F-11 | Contract proposed, open review | #140 / PR #141 | Not implemented |
| F-12 | Partial: identified rating/single-choice slice delivered | #138 → PR #139 → #150 | AC-240/245/247 passed. AC-241/242/246/248 partial. AC-243/244 open |
| F-13 | Contract proposed, open review | #124 / PR #125 | Not implemented |
| F-14 | Contract proposed, open review | #98 / PR #99 | One 500-response baseline (F-10 TEST-213 workload). Full matrix not run |

## Version history

| Version | Date | Change and reason |
|---|---|---|
| 1.0 | 6 Nov 2026 | Initial inventory of SR-01 and F-01..F-14. |
| 1.1 proposed | 25 Nov 2026 | Lab 7 F-03 extension (#87), recorded before implementation. |
| 1.2 | 29 Nov 2026 | Issue #153, A with Claude Opus 5.5: record accepted Lab 7 status, the identified-only F-12 dependency revision (D-09) and the current status of every feature. No ID changes. |

## Final Delivery release, 10 December 2026

Main commit 92ca03adc87b439ad61c27e42fdd7b5628751124 includes the Sprint 1 and Sprint 2 features listed in the historical table, the Lab 7 F-03 extension, and the four Sprint 3 features below. Independent acceptance and associated retests are tracked on [Issue #159](https://github.com/Punge089/classpulse/issues/159).

| Feature | Released behavior | Integration |
| --- | --- | --- |
| F-11 | Anonymous surveys, separate participation and answer records, aggregate threshold of five | [PR #141](https://github.com/Punge089/classpulse/pull/141) |
| F-12 | Owned identified CSV for all four question types and aggregate-only anonymous CSV | [PR #165](https://github.com/Punge089/classpulse/pull/165) |
| F-13 | Identified section filtering and paginated text answers | [PR #162](https://github.com/Punge089/classpulse/pull/162) |
| F-14 | Summary performance, recoverable UI states and responsive layouts | [PR #178](https://github.com/Punge089/classpulse/pull/178) |

The 375 px contract covers the assessed screens. Follow-up checks also exercise long titles and text at 768 and 1280 px. See [traceability](traceability.md#final-delivery-verification) for verified results and open checks.
