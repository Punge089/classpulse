# Requirements traceability — ClassPulse

**Version 1.7 · 29 Nov 2026 · Author: Punge089 · Reviewer: book6349** · the complete current matrix is in [Current verification matrix](#current-verification-matrix-d2-candidate-v17). The 42-row table directly below is the historical Sprint 1 baseline (v1.4/v1.5), kept unchanged · see the version history at the end

One row per baseline requirement (18 FR + 14 BR + 10 NFR = 42). Sprint 1 AC and test IDs come from the
Sprint 1 contracts (`docs/sprints/sprint-1/`). The last two columns of the Sprint 1 rows were filled from the output of `python tools/test_results.py` on the release tag `v1.0.0-sprint1` (commit `d4bad74`, Issue I-10 and I-11);
the full table is `docs/sprints/sprint-1/test-results.md`. Rows planned for Sprint 2 or 3 say "not run yet", never "pass".

| Requirement | Feature or responsibility | Sprint | AC | Planned test | Actual test (file::name) | Result @ commit |
|---|---|---|---|---|---|---|
| FR-01 | F-01 Authentication, session and access control | 1 | AC-01, AC-02, AC-03, AC-04, AC-08, AC-09 | TEST-01…05, 08, 09, 55, 56 | auth.test.ts (TEST-01, 02, 03, 04, 05, 55, 56); auth.spec.ts (TEST-08, 09) | PASS, 10 tests @ d4bad74 |
| FR-02 | F-03 Survey authoring and lifecycle | 1 | AC-10, AC-11 | TEST-10, 11, 12 | ownerSurveys.test.ts (TEST-10, 12); surveyValidation.test.ts (TEST-11) | PASS, 29 tests @ d4bad74 |
| FR-03 | F-03 Survey authoring and lifecycle | 1 | AC-10, AC-11 | TEST-10, 11, 12 | ownerSurveys.test.ts (TEST-10, 12); surveyValidation.test.ts (TEST-11) | PASS, 29 tests @ d4bad74 |
| FR-04 | F-03 Survey authoring and lifecycle | 1 | AC-13 | TEST-14 | ownerSurveys.test.ts (TEST-14) | PASS, 1 test @ d4bad74 |
| FR-05 | F-03 Survey authoring and lifecycle | 1 | AC-15 | TEST-17 | ownerSurveys.test.ts (TEST-17) | PASS, 1 test @ d4bad74 |
| FR-06 | F-04 Response submission | 1 | AC-20, AC-29 | TEST-22, 39 | responses.test.ts (TEST-22, 39) | PASS, 2 tests @ d4bad74 |
| FR-07 | F-04 Response submission | 1 | AC-21, AC-28 | TEST-23, 32, 40 | responses.test.ts (TEST-23); respond.spec.ts (TEST-32); journey.spec.ts (TEST-40) | PASS, 3 tests @ d4bad74 |
| FR-08 | F-05 Aggregate summary | 1 | AC-30, AC-31, AC-33, AC-34 | TEST-33, 34, 35, 37, 38, 40 | summary.test.ts (TEST-33, 34, 35, 37); journey.spec.ts (TEST-38, 40) | PASS, 10 tests @ d4bad74 |
| FR-09 | F-03 Survey authoring and lifecycle | 1 | AC-18 | TEST-20 | ownerSurveys.test.ts (TEST-20) | PASS, 1 test @ d4bad74 |
| FR-10 | F-06 Draft editing | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-11 | F-07 Extended question types | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-12 | F-08 Scheduled closing | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-13 | F-09 My responses | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-14 | F-10 Eligibility by section + response rate | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-15 | F-10 Eligibility by section + response rate | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-16 | F-11 Anonymous mode | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-17 | F-12 CSV export | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| FR-18 | F-13 Analysis filters + text answers | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| BR-01 | F-06 Draft editing | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| BR-02 | F-03 Survey authoring and lifecycle | 1 | AC-11 | TEST-11, 12 | surveyValidation.test.ts (TEST-11); ownerSurveys.test.ts (TEST-12) | PASS, 28 tests @ d4bad74 |
| BR-03 | F-03 Survey authoring and lifecycle | 1 | AC-14 | TEST-15, 16 | surveyLifecycle.test.ts (TEST-15); ownerSurveys.test.ts (TEST-16) | PASS, 7 tests @ d4bad74 |
| BR-04 | F-04 Response submission | 1 | AC-23 | TEST-26 | responses.test.ts (TEST-26) | PASS, 1 test @ d4bad74 |
| BR-05 | F-04 Response submission | 1 | AC-24 | TEST-27 | responses.test.ts (TEST-27) | PASS, 1 test @ d4bad74 |
| BR-06 | F-04 Response submission | 1 | AC-22, AC-50 | TEST-24, 25, 50 | responses.test.ts (TEST-24, 25); constraints.test.ts (TEST-50) | PASS, 3 tests @ d4bad74 |
| BR-07 | F-04 Response submission | 1 | AC-25 | TEST-28, 29 | responseValidation.test.ts (TEST-28); responses.test.ts (TEST-29) | PASS, 14 tests @ d4bad74 |
| BR-08 | F-03 Survey authoring and lifecycle | 1 | AC-12 | TEST-13 | ownerSurveys.test.ts (TEST-13) | PASS, 1 test @ d4bad74 |
| BR-09 | F-04 Response submission | 1 | AC-26 | TEST-30 (also asserts PUT and DELETE → 404, per F-04 v1.1) | responses.test.ts (TEST-30) | PASS, 1 test @ d4bad74 |
| BR-10 | F-04 Response submission | 1 | AC-28 | TEST-32 | respond.spec.ts (TEST-32) | PASS, 1 test @ d4bad74 |
| BR-11 | F-08 Scheduled closing | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| BR-12 | F-07 Extended question types | 2 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| BR-13 | F-11 Anonymous mode | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| BR-14 | F-11 Anonymous mode | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| NFR-01 | F-01 Authentication, session and access control | 1 | AC-06 | TEST-06 (stored hash), TEST-57 (no password or token in the server's console output) | password.test.ts (TEST-06); auth.test.ts (TEST-57) | PASS, 2 tests @ d4bad74 |
| NFR-02 | F-01 Authentication, session and access control | 1 | AC-07 | TEST-07 | unauthenticated.test.ts (TEST-07) | PASS, 13 tests @ d4bad74 |
| NFR-03 | F-01 Authentication, session and access control (the middleware); the wrong-role and ownership negative tests live in F-03 (AC-16, AC-17), F-04 (AC-20 owner on the list, AC-26, AC-27, AC-29) and F-05 (AC-32) | 1 | AC-16, AC-17, AC-20, AC-26, AC-27, AC-29, AC-32 | TEST-18, 19, 22, 30, 31, 39, 36 | ownerSurveys.test.ts (TEST-18, 19); responses.test.ts (TEST-22, 30, 31, 39); summary.test.ts (TEST-36) | PASS, 7 tests @ d4bad74 |
| NFR-04 | F-01 Authentication, session and access control | 1 | AC-04, AC-05 | TEST-04, 05 | auth.test.ts (TEST-04, 05) | PASS, 2 tests @ d4bad74 |
| NFR-05 | SR-01 Persistence foundation: schema, migrations, seed, test DB | 1 / Lab 5 | manual check in DEMO-1 (restart, then reload saved response) | manual, no automated test | manual check (DEMO-1: restart, then reload a saved response) | manual, evidence in Part F |
| NFR-06 | F-14 Hardening: performance, responsive UI, error handling | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| NFR-07 | F-14 Hardening: performance, responsive UI, error handling (Sprint 1: the screens of F-01, F-03, F-04, F-05) | 1 / 3 | AC-08, AC-19, AC-28 (3 forms) + manual list-state checklist | TEST-08, 21, 32, 40 + manual | auth.spec.ts (TEST-08); owner-survey.spec.ts (TEST-21); respond.spec.ts (TEST-32); journey.spec.ts (TEST-40) | PASS, 5 tests @ d4bad74 (plus the manual list-state checklist, Part F) |
| NFR-08 | F-11 Anonymous mode | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |
| NFR-09 | SR-01 Persistence foundation: schema, migrations, seed, test DB | 1 | review checklist in PR template + `git grep` secret check | manual, release PR | manual check on the release PR (template checklist and secret scan) | manual, evidence in the release PR |
| NFR-10 | F-14 Hardening: performance, responsive UI, error handling | 3 | to be defined in the Sprint 2/3 contract | planned later | not run yet | not run yet |

## Coverage gaps (historical, Sprint 1 baseline)

Current gaps are listed under [Current coverage gaps](#current-coverage-gaps-v17).


- NFR-05 is split: the restart half is checked manually in Sprint 1 (DEMO-1); the redeployment half is verified in Lab 5.
- NFR-06 (performance) has no acceptance criterion yet; it is specified and measured in Sprint 3 (F-14).
- NFR-07 is verified for 3 forms and 3 lists in Sprint 1; the remaining screens are verified in Sprint 3.
- NFR-10 (375 px layout) is verified in Sprint 3; Sprint 1 only avoids breaking it.
- NFR-05 and NFR-09 have no automated Sprint 1 test; they use a manual check and a release-PR review checklist, which is disclosed here on purpose.
- All Sprint 2 and Sprint 3 FR/BR/NFR rows have a feature and sprint but no AC or test yet; this is allowed at this checkpoint and is filled when each sprint's contracts are written.

## Approved changes

| Change | Date | Reason | Approved by |
|---|---|---|---|
| (none at v1.5; see [Approved changes since v1.5](#approved-changes-since-v15)) | | | |

## Lab 5 verification extension - NFR-05

The 42 baseline requirement rows above retain the assessed Sprint 1 results and fixed tag. This extension records the later Lab 5 persistence outcome; it does not rename IDs or turn manual observations into automated tests.

| Requirement / contract | Actual check and observed result | Peer acceptance |
|---|---|---|
| NFR-05 / [L5-8 AC1-AC4](labs/lab-05/L5-8-persistence.md) | [C-05 evidence](labs/lab-05/evidence/C-05.md): saved survey 2, response 1 and owner summary retained after same-image restart and reviewed main redeployment. Compatible backward/forward runs 43588464331 / 43589308055 retain the same SQL attachment, saved survey and owner aggregate; final classpulse-00006-6w6 has accepted image1fe3e3b/digest60f61c...07795 at100% traffic. Direct response1 was not separately reopened during those two manual phases; that limit is disclosed. Public read-only smoke4/4 per phase is a separate live check, not a new full unit-suite count. | B approved [PR57](https://github.com/Punge089/classpulse/pull/57) restart, [PR63](https://github.com/Punge089/classpulse/pull/63) redeployment and [PR66](https://github.com/Punge089/classpulse/pull/66) final cycle at aad4dd6 before merge31ea48e. [Issue32](https://github.com/Punge089/classpulse/issues/32) is closed after final acceptance. |

## Version history

| Version | Date | Change and reason |
|---|---|---|
| 1.0 | 6 Nov 2026 | Initial matrix of the 42 baseline requirements. |
| 1.1 | 6 Nov 2026 | After the review of PR #13 by book6349: NFR-03 now maps the negative tests of F-03, F-04 (including the new survey-detail test AC-29/TEST-39) and F-05, and names the one operation without a test (`GET /api/surveys` as an owner) as a coverage gap. Also brought up to date with the contracts as they stand: FR-01 gains AC-09/TEST-55 and TEST-56 (F-01 v1.1, v1.2), FR-06 gains AC-29/TEST-39, BR-09 notes that TEST-30 asserts PUT/DELETE (F-04 v1.1), NFR-01 gains TEST-57 (F-01 v1.3). |
| 1.2 | 7 Nov 2026 | The NFR-03 gap named in v1.1 is closed: F-04 v1.2 (book6349, commit 42826b8) adds the owner-role `GET /api/surveys` request to TEST-22, which asserts 403 `FORBIDDEN` with no survey list in the body. I read the test in `server/tests/api/responses.test.ts` at that commit before removing the gap. NFR-03 now maps TEST-22 and AC-20, and the gap bullet is gone. |
| 1.3 | 7 Nov 2026 | I-10: the result columns of the 23 Sprint 1 rows that have automated tests are filled (NFR-05 and NFR-09 say "manual" and point to their evidence) from `python tools/test_results.py` on commit `4eb2dce` (server 101, client 1, e2e 8 passed, 0 failed, 0 skipped, exit 0). TEST-40 (journey, `docs/sprints/sprint-1/I-10-journey.md`) is added to FR-07, FR-08 and NFR-07 next to the tests that already covered them. |
| 1.4 | 8 Nov 2026 | I-11: the Sprint 1 results were produced again in a clean clone at the release tag `v1.0.0-sprint1` (commit `d4bad74`): server 101, client 1, e2e 8 passed, 0 failed, 0 skipped, generator exit 0, 39 of 39 acceptance criteria pass. The table is identical to the run on `4eb2dce` apart from the commit and the time, so the result cells now say `@ d4bad74`. |
| 1.5 | 15 Nov 2026 | Issue33: add the verified Lab5 NFR-05 persistence extension with exact accepted evidence/review links and manual-readback limits. Preserve all42 baseline rows, Sprint1 result counts and protected tag; extension review requested from B. |


## Lab 7 traceability revision v1.6 - Issue #87 (proposal record)

*Status at v1.7: the change was accepted (B C3 on #87) and released through #143. The NOT RUN wording below is the preserved pre-implementation record. Current results are in the v1.7 matrix.*


The42 original baseline rows/results above are historical; none is relabeled as proof of new code. Proposed new/current behavior is NOT IMPLEMENTED, NOT RUN, NOT ACCEPTED. B C3 pending. [Contract and complete STS](labs/lab-07/maintenance-contract.md).

| Requirement | Feature / delivery | AC | Planned test / file | Actual result/version |
|---|---|---|---|---|
| FR-19 (new) | F-03 / Lab 7 and D2 | AC-100..111 | TEST-100..114; server/tests/api/surveyReopen.test.ts, unit/surveyLifecycle.test.ts, unit/surveyReopenValidation.test.ts, client/tests/surveyReopen.test.tsx, e2e/survey-reopen.spec.ts | NOT RUN; contract proposed |
| BR-03 revised | F-03 / Lab 7 | AC-100/101/103/104 | TEST-100/103/104/105/106/114; retain TEST-15/16 old publish/close expectations | NOT RUN; old Sprint1 PASS does not cover reopen |
| BR-15 (new) | F-03 / Lab 7 | AC-102/103/104/106/107/109 | TEST-101/102/105/106/108/109/111 | NOT RUN; contract proposed |

Preserved cross-cutting NFR-02/03 are explicitly tested by AC-105/TEST-107; persistence NFR-05 by AC-109/111 and TEST-111/113; original BR-04..10 by AC-108/TEST-110 and full regression. These are planned mappings, not new baseline requirements or passing results. Version1.6 proposed,25Nov2026,A: add changed requirement mappings and disclose unimplemented/unexecuted status before tests/code.

## Current verification matrix (D2 candidate, v1.7)

Results come from the D2 candidate `567b4fc`. Its release CI [46153110914](https://github.com/Punge089/classpulse/actions/runs/46153110914) and main-push Deploy [46155482624](https://github.com/Punge089/classpulse/actions/runs/46155482624) each passed server 321, client 32 and Chromium 16, with 0 failed and 0 skipped. A local replay of `567b4fc` on disposable PostgreSQL produced the same counts. Checks added by #153 are marked **#153**: they ran on head `ff3fc5c` (PR #154) with server 332, client 36 and Chromium 16 passed, 0 failed, 0 skipped. Per-AC detail is in each feature contract and in `evidence/sprint-2/`. "Not run" means planned and unexecuted. No unexecuted test is counted as a pass.

| Req | Feature / sprint | AC or NFR check | Planned tests | Actual file(s) | Result @ version |
|---|---|---|---|---|---|
| FR-01 | F-01 / 1 | AC-01..04, 08, 09 | TEST-01..05, 08, 09, 55, 56 | auth.test.ts; auth.spec.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-02, FR-03 | F-03 / 1 | AC-10, 11 | TEST-10..12 | ownerSurveys.test.ts; surveyValidation.test.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-04 | F-03 / 1 | AC-13 | TEST-14 | ownerSurveys.test.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-05 | F-03 / 1 | AC-15 | TEST-17 | ownerSurveys.test.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-06 | F-04 / 1 | AC-20, 29 | TEST-22, 39 | responses.test.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-07 | F-04 / 1 | AC-21, 28 | TEST-23, 32, 40 | responses.test.ts; respond.spec.ts; journey.spec.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc (J1 journey) |
| FR-08 | F-05 / 1 | AC-30, 31, 33, 34 | TEST-33..35, 37, 38, 40 | summary.test.ts; journey.spec.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-09 | F-03 / 1 | AC-18 | TEST-20 | ownerSurveys.test.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc |
| FR-10 | F-06 / 2 | AC-120..128 | TEST-120..131 | draftEditing.test.ts; draftEditing.test.tsx; draft-editing.spec.ts | PASS @ 567b4fc. TEST-131 is the regression/review obligation: release CI and PR #93 review |
| FR-11 | F-07 / 2 | AC-140..151 | TEST-140..151 | extendedQuestionTypes.test.ts/.tsx; responseValidation.test.ts; summary.test.ts; constraints.test.ts; responseHistory.test.ts; extended-question-types.spec.ts | PASS @ 567b4fc |
| FR-12 | F-08 / 2 | AC-180..189 | TEST-180..198 | scheduledClosing.test.ts; unit/surveySchedule.test.ts; client scheduledClosing.test.tsx; scheduled-closing.spec.ts; TEST-191 evidence | TEST-180..182, 184, 186, 188, 193, 195 PASS @ 567b4fc. TEST-183, 185, 187, 189..192, 194, 196..198 PASS **#153** |
| FR-13 | F-09 / 2 | AC-160..179 | TEST-160..179 | responseHistory.test.ts/.tsx; response-history.spec.ts | PASS @ 567b4fc |
| FR-14 | F-10 / 2 | AC-200..204, 206, 207 | TEST-200..207, 210..212 | sectionEligibility.test.ts/.tsx; sectionEligibilityMigration.test.ts; section-eligibility.spec.ts | PASS @ 567b4fc. TEST-207 PASS **#153** |
| FR-15 | F-10 / 2 | AC-205, 207, 208 | TEST-208, 209, 211..213 | sectionEligibility.test.ts/.tsx; section-eligibility.spec.ts | PASS @ 567b4fc. TEST-209 PASS **#153** |
| FR-16 | F-11 / 3 | Contract #141 (proposed) | per F-11 STS | — | Not run. Not implemented |
| FR-17 | F-12 / 3 | AC-240..248 | TEST-240..248 | ownerExport.test.ts; unit/surveyCsv.test.ts; owner-export.spec.ts | Partial. AC-240/245/247 PASS @ 567b4fc. AC-241 checked inside TEST-240 (TEST-241 is not a separate case). AC-242/244/246/248 identified slice only. AC-243 not run (needs F-11) |
| FR-18 | F-13 / 3 | Contract #125 (proposed) | per F-13 STS | — | Not run. Not implemented |
| FR-19 | F-03 Lab 7 | AC-100..111 | TEST-100..114 | surveyReopen.test.ts; unit/surveyLifecycle.test.ts; unit/surveyReopenValidation.test.ts; surveyReopen.test.tsx; survey-reopen.spec.ts | PASS @ #143 release and re-run PASS @ 567b4fc |
| BR-01 | F-06 / 2 | AC-120, 122..126 | TEST-120..126 | draftEditing.test.ts | PASS @ 567b4fc |
| BR-02 | F-03 / 1, F-06 / 2 | AC-11; AC-121 | TEST-11, 12; TEST-121, 122 | surveyValidation.test.ts; draftEditing.test.ts | PASS @ 567b4fc |
| BR-03 | F-03 / 1 + Lab 7 | AC-14; AC-100, 101, 103, 104 | TEST-15, 16; TEST-100, 103..106, 114 | ownerSurveys.test.ts; surveyReopen.test.ts | PASS @ 567b4fc |
| BR-04..BR-10 | F-04, F-03 / 1 | AC-22..26, 28, 50; AC-12 | TEST-13, 24..30, 32, 50 | responses.test.ts; responseValidation.test.ts; respond.spec.ts | PASS @ d4bad74. Re-run PASS @ 567b4fc. Preserved through Lab 7 AC-108/TEST-110 |
| BR-11 | F-08 / 2 | AC-183..187 | TEST-184..190, 195..198 | scheduledClosing.test.ts; unit/surveySchedule.test.ts | TEST-184, 186, 188, 195 PASS @ 567b4fc. TEST-185, 187, 189, 190, 196..198 PASS **#153** |
| BR-12 | F-07 / 2 | AC-142..145, 147 | TEST-141..145, 147 | responseValidation.test.ts; extendedQuestionTypes.test.ts; summary.test.ts | PASS @ 567b4fc |
| BR-13, BR-14 | F-11 / 3 | Contract #141 (proposed) | per F-11 STS | — | Not run. Not implemented |
| BR-15 | F-03 Lab 7 | AC-102..104, 106, 107, 109 | TEST-101, 102, 105, 106, 108, 109, 111 | surveyReopen.test.ts | PASS @ 567b4fc |
| NFR-01 | F-01 / 1 | AC-06 | TEST-06, 57 | password.test.ts; auth.test.ts | PASS @ 567b4fc |
| NFR-02 | F-01 / 1 | AC-07 | TEST-07 | unauthenticated.test.ts | PASS @ 567b4fc |
| NFR-03 | F-01 + every owner/respondent route | AC-16, 17, 20, 26, 27, 29, 32 and new access AC | TEST-18, 19, 22, 30, 31, 36, 39; TEST-124, 173, 174, 176, 183, 204, 240 | ownerSurveys/responses/summary/draftEditing/responseHistory/scheduledClosing/sectionEligibility/ownerExport tests | PASS @ 567b4fc. TEST-183 PASS **#153** |
| NFR-04 | F-01 / 1 | AC-04, 05 | TEST-04, 05 | auth.test.ts | PASS @ 567b4fc |
| NFR-05 | SR-01 / 1 + Lab 5 | Restart and redeploy retain records | DEMO-1; L5-8 C-05; Lab 7 TEST-111/113 | C-05 evidence; surveyReopen tests | PASS (Lab 5 C-05, live `classpulse-00006-6w6`). Candidate local persistence J1/J2/J4 PASS. **Authenticated live readback on `classpulse-00009-5fk` pending** |
| NFR-06 | F-14 / 3 | Summary p95 ≤ 500 ms, 500 responses | F-14 STS | TEST-213 workload benchmark | Partial: one local baseline, p95 101.92 ms on `b943c58` (500 responses, 20 questions). F-14 accepted workload not run |
| NFR-07 | F-14 / 1, 3 | Validation, loading, empty and error states | TEST-08, 21, 32, 40; Sprint 2 TEST-129, 149, 179, 192, 211 | auth/owner-survey/respond/journey specs; client tests | Sprint 1 and Sprint 2 screens PASS @ 567b4fc (TEST-192 **#153**). Full F-14 screen matrix not run |
| NFR-08 | F-11 / 3 | No identity linkage in anonymous mode | per F-11 STS | — | Not run. Not implemented |
| NFR-09 | SR-01 / 1 | No secrets in Git or bundle | PR checklist + `git grep` | release PRs; F-07 redaction #151/#152 | PASS (manual review). Redaction follow-up merged |
| NFR-10 | F-14 / 3 | 375 px without horizontal scroll | F-14 STS | — | Not run |

## Current coverage gaps (v1.7)

1. **Not implemented:** FR-16, FR-18, BR-13, BR-14, NFR-08 (F-11, F-13). Their contracts are proposed and open.
2. **Partially verified:** FR-17 / F-12. AC-243 (anonymous export) is not run. AC-244/246/248 cover the identified slice only, and TEXT/MULTI_CHOICE export is outside the slice. TEST-241 and TEST-248 are not separate cases.
3. **Partial measurement:** NFR-06 (one local baseline only), NFR-07 (F-14 full screen matrix), NFR-10 (not run).
4. **Live persistence:** NFR-05 authenticated readback on the current revision is pending. Public smoke checks passed.
5. **Not yet in a release:** the #153 F-08/F-10 checks pass on PR #154 but are not yet on `main`.
6. **Known defect:** #126, an intermittent TEST-32 logout/login timeout seen twice in CI on draft PRs. Same-head reruns passed. The cause is not established.

## Approved changes since v1.5

| Change | Date | Reason | Approved by |
|---|---|---|---|
| FR-19 and BR-15 added, BR-03 and D-08 revised (controlled reopen with audit) | 25–27 Nov 2026 | Extend collection after a class interruption without losing answers ([Lab 7 contract](labs/lab-07/maintenance-contract.md)) | B C3 on #87. Released through #143. No individual instructor/TA approval, per the supplied course announcement ([record](labs/lab-07/assignment-changes.md)) |
| BR-11 extended to reopen, with post-lock server time (F-08 v1.2) | 27 Nov 2026 | Integrate F-08 with the Lab 7 reopen | B review on PR #131 (#130) |
| D-09: F-12 first slice identified-only, independent of F-11 | 28 Nov 2026 | Deliver a tested Sprint 3 workflow without weakening anonymity rules | B review of the F-12 contract (#138) and PR #139 |

## Version 1.7 history entry

| Version | Date | Change and reason |
|---|---|---|
| 1.6 proposed | 25 Nov 2026 | Lab 7 mappings before implementation (record above). |
| 1.7 | 29 Nov 2026 | Issue #153, A with Claude Opus 5.5: add the complete current matrix for every FR/BR/NFR at the D2 candidate, current coverage gaps and approved changes. Mark the Sprint 1 table and gaps as historical and the v1.6 proposal as accepted. No row or ID removed. |

## Final Delivery verification

Assessed commit: 92ca03adc87b439ad61c27e42fdd7b5628751124. [Required deployment workflow](https://github.com/Punge089/classpulse/actions/runs/48389569765) passed 366 server tests, 36 client tests and 55 Chromium cases, with zero failures and zero skips in those suites. Server and client builds, Docker build, migration and live smoke completed. The commands were npm test in server and client, then npm run test:e2e -- --reporter=line from the root. The verdicts below describe the evidence at this commit. Live UAT is tracked in [Issue #159](https://github.com/Punge089/classpulse/issues/159).

| Requirement | Feature / sprint | AC or target | Planned verification | Test or evidence location | Result at release |
| --- | --- | --- | --- | --- | --- |
| FR-01 | F-01 / 1 | AC-01..04, 08, 09 | TEST-01..05, 08, 09, 55, 56 | auth.test.ts; auth.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-02 | F-03 / 1 | AC-10, 11 | TEST-10..12 | ownerSurveys.test.ts; surveyValidation.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-03 | F-03 / 1 | AC-10, 11 | TEST-10..12 | ownerSurveys.test.ts; surveyValidation.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-04 | F-03 / 1 | AC-13 | TEST-14 | ownerSurveys.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-05 | F-03 / 1 | AC-15 | TEST-17 | ownerSurveys.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-06 | F-04 / 1 | AC-20, 29 | TEST-22, 39 | responses.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-07 | F-04 / 1 | AC-21, 28 | TEST-23, 32, 40 | responses.test.ts; respond.spec.ts; journey.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-08 | F-05 / 1 | AC-30, 31, 33, 34 | TEST-33..35, 37, 38, 40 | summary.test.ts; journey.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-09 | F-03 / 1 | AC-18 | TEST-20 | ownerSurveys.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-10 | F-06 / 2 | AC-120..128 | TEST-120..131 | draftEditing.test.ts; draftEditing.test.tsx; draft-editing.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-11 | F-07 / 2 | AC-140..151 | TEST-140..151 | extendedQuestionTypes.test.ts/.tsx; responseValidation.test.ts; summary.test.ts; constraints.test.ts; responseHistory.test.ts; extended-question-types.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-12 | F-08 / 2 | AC-180..189 | TEST-180..198 | scheduledClosing.test.ts; unit/surveySchedule.test.ts; client scheduledClosing.test.tsx; scheduled-closing.spec.ts; TEST-191 evidence | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-13 | F-09 / 2 | AC-160..179 | TEST-160..179 | responseHistory.test.ts/.tsx; response-history.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-14 | F-10 / 2 | AC-200..204, 206, 207 | TEST-200..207, 210..212 | sectionEligibility.test.ts/.tsx; sectionEligibilityMigration.test.ts; section-eligibility.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-15 | F-10 / 2 | AC-205, 207, 208 | TEST-208, 209, 211..213 | sectionEligibility.test.ts/.tsx; section-eligibility.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-16 | F-11 / 3 | AC-220..228 | TEST-220..228 | anonymousMode.test.ts; anonymous-mode.spec.ts; migration-preservation.json | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-17 | F-12 / 3 | AC-240..248 | TEST-240..248 | ownerExport.test.ts; surveyCsv.test.ts; owner-export.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-18 | F-13 / 3 | AC-260..267 | TEST-260..267 | surveyAnalysis.test.ts; survey-analysis.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| FR-19 | F-03 Lab 7 | AC-100..111 | TEST-100..114 | surveyReopen.test.ts; unit/surveyLifecycle.test.ts; unit/surveyReopenValidation.test.ts; surveyReopen.test.tsx; survey-reopen.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-01 | F-06 / 2 | AC-120, 122..126 | TEST-120..126 | draftEditing.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-02 | F-03 / 1, F-06 / 2 | AC-11; AC-121 | TEST-11, 12; TEST-121, 122 | surveyValidation.test.ts; draftEditing.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-03 | F-03 / 1 + Lab 7 | AC-14; AC-100, 101, 103, 104 | TEST-15, 16; TEST-100, 103..106, 114 | ownerSurveys.test.ts; surveyReopen.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-04 | F-04 / 1; F-08 / 2; F-11 / 3 | AC-23, 184..187, 224 | TEST-26; TEST-184..190; TEST-224 | responses.test.ts; scheduledClosing.test.ts; anonymousMode.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-05 | F-04 / 1; F-10 / 2; F-11 / 3 | AC-24, 200..204, 224 | TEST-27; TEST-200..207; TEST-224 | responses.test.ts; sectionEligibility.test.ts; anonymousMode.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-06 | F-04 / 1, SR-01 / 1; F-11 / 3 | AC-22, 50, 223 | TEST-24, 25, 50; TEST-223 | responses.test.ts; constraints.test.ts; anonymousMode.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-07 | F-04 / 1; F-07 / 2; F-11 / 3 | AC-25, 142..145, 224 | TEST-28, 29; TEST-142..145; TEST-224 | responseValidation.test.ts; responses.test.ts; extendedQuestionTypes.test.ts; anonymousMode.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-08 | F-03 / 1; F-11..13 / 3 | AC-12, 225, 241, 264 | TEST-13, 225, 241, 264 | ownerSurveys.test.ts; anonymousMode.test.ts; ownerExport.test.ts; surveyAnalysis.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-09 | F-04 / 1; F-09 / 2; F-11 / 3 | AC-26, 160..179, 226 | TEST-30; TEST-160..179; TEST-226 | responses.test.ts; responseHistory.test.ts; anonymousMode.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-10 | F-04 / 1; F-11 / 3 | AC-28, 221 | TEST-32, 221 | respond.spec.ts; anonymous-mode.spec.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-11 | F-08 / 2 | AC-183..187 | TEST-184..190, 195..198 | scheduledClosing.test.ts; unit/surveySchedule.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-12 | F-07 / 2 | AC-142..145, 147 | TEST-141..145, 147 | responseValidation.test.ts; extendedQuestionTypes.test.ts; summary.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-13 | F-11 / 3 | AC-220, 222..224, 226..228 | TEST-220, 222..224, 226..228 | anonymousMode.test.ts; migration-preservation.json | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-14 | F-11..13 / 3 | AC-225, 227, 243, 265 | TEST-225, 227, 243, 265 | anonymousMode.test.ts; ownerExport.test.ts; surveyAnalysis.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| BR-15 | F-03 Lab 7 | AC-102..104, 106, 107, 109 | TEST-101, 102, 105, 106, 108, 109, 111 | surveyReopen.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-01 | F-01 / 1 | AC-06 | TEST-06, 57 | password.test.ts; auth.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-02 | F-01 / 1 | AC-07 | TEST-07 | unauthenticated.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-03 | F-01 / 1 and protected routes / 1..3 | Role and ownership denials, including AC-224..227, 241, 264 | Earlier access cases plus TEST-224..227, 241, 264 | Existing access suites; anonymousMode.test.ts; ownerExport.test.ts; surveyAnalysis.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-04 | F-01 / 1 | AC-04, 05 | TEST-04, 05 | auth.test.ts | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-05 | SR-01 / 1 and delivery pipeline | Saved data persists after restart and redeploy | DEMO-1; Lab 5 C-05; G3 matched pre/post readback | C-05 evidence; final run, revision and synthetic readback | PASS on final release. [G3 readback](https://github.com/Punge089/classpulse/issues/159#issuecomment-7579191306) passed on revision classpulse-00012-wkr. Synthetic survey #30 retained one response, a rating average of 4.00/5.00 and the same rating buckets and roster rate across the redeploy. |
| NFR-06 | F-14 / 3 | Summary p95 ≤ 500 ms for 500 responses | F-14 STS; T23 final run | Summary benchmark tool and actual sample/output record | PASS locally at the release commit. 74.5256 ms p95; see the benchmark artifact below. |
| NFR-07 | F-14 / 1, 3 | Applicable loading, empty, error and validation states | Earlier browser/client suites and F-14 final state inventory | Client state suites; hardening.spec.ts; screen inventory | PASS for automated state coverage on the release. Independent live screen checks pending. |
| NFR-08 | F-11..13 / 3 | Separate stores and safe summary, history, export and analysis | TEST-222, 223, 225..228, 243, 265 | anonymousMode.test.ts; ownerExport.test.ts; surveyAnalysis.test.ts; migration-preservation.json | PASS in release automated suite; independent live UAT pending where applicable. |
| NFR-09 | SR-01 / 1 and final delivery | No secrets in repo, evidence or supplied bundle | PR checklist and final credential scan | Release PRs; redaction #151/#152; final review evidence | INCOMPLETE pending final artifact scan. Prior PRs #151 and #152 record release redaction work. |
| NFR-10 | F-14 / 3 | Every assessed screen at 375 px without page-wide horizontal scroll | F-14 responsive STS and final screen inventory | hardening.spec.ts; viewport observations | PASS for automated 375 px cases on the release. Independent live checks pending. |

[NFR-06 benchmark and samples](../evidence/sprint-3/F-14/final-release-benchmark.md) record 500 responses, 20 questions, five warmups and 20 authenticated HTTP measurements on disposable local PostgreSQL. The target is 500 ms p95.

See the [Definition of Done and defect register](final-delivery-review.md) for live blockers and retest scope.
