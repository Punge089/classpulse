# F-14 UI state inventory - working checkpoint

Date: 8 December 2026 (Asia/Bangkok)
Source reviewed: sprint-2-staging at b108a2b570e0ff901e11c4faaf7c9f66ec7cf101.
Purpose: map the screens and visible states that still need verification for NFR-07 and NFR-10.

This is a source-review checklist, not a final acceptance result. The F-13 implementation branch and the late F-11/F-12 work are not part of this staging snapshot. The final integrated release candidate, deployed behavior, and human UAT remain unverified.

## Current route inventory

| Route | Screen and states to verify | Evidence checkpoint |
|---|---|---|
| / and unknown paths | Root redirect to login; not-found page; signed-out, wrong-role, and expired-session behavior at role guards. | No F-14 viewport/state run listed for these transitions. |
| /login | Idle form, request pending, invalid credentials and service error; keyboard submit and visible focus. | TEST-285 covers owner sign-in at 375px and 1280px in PR #99. Auth failure coverage is in the existing browser suite; full responsive/error matrix remains open. |
| /owner | Owner survey list loading, empty, loaded, and API error; links and list overflow. | TEST-286 covers loading, empty, and 503 at 375px in PR #99. |
| /owner/surveys/new | Course loading/error, required-field validation, option/question limits, submitting, and create failure; keyboard access to all form controls. | TEST-285 saves a draft at 375px and 1280px. TEST-286/287 at head 80cd779 covers course loading, simulated 503, and real server validation/pending state at 375px; exact CI 48072589783 passed. Other final-candidate states remain open. |
| /owner/surveys/:id | Loading/not-found, draft/published/closed lifecycle actions, pending and failed mutations, stale-version reload, scheduled close, reopen reason validation, and lifecycle-history loading/empty/error/retry/pagination. | Existing lifecycle tests cover several paths. F-14 still needs a single 375px screen/state inventory on the integrated candidate. |
| /owner/surveys/:id/edit | Loading/not-found, validation, save pending/failure, 409 stale edit with unsaved content retained, and add/remove/reorder controls by keyboard. | PR #173's TEST-285/286 stale-edit check passed at 375px. PR #174's 20-question, 112-character prompt check passed at 375x812 and 1280x812 in CI 48206922820; its evidence commit passed CI 48208451604. The latest TEST-284 head is recorded below. Full integrated-candidate state coverage and independent UAT remain open. |
| /owner/surveys/:id/summary | Loading/error, no responses, empty eligible roster, aggregate results, and CSV pending/error; test long values, wrapping, and no horizontal overflow. | TEST-285 includes the owner draft screen only. F-13 section/text filters and F-12 export integration are pending on this staging snapshot. |
| /surveys | Respondent list loading, empty, loaded, and API error; keyboard navigation and long-title wrapping. | TEST-286 covers loading, empty, and 503 at 375px in PR #99. |
| /surveys/:id | Answer-form loading/error, required-field validation, pending/failed submit, closed survey, and keyboard-only completion. | TEST-287 covers an identified answer flow at 375px. F-11 anonymous-mode behavior is in staging as of merge 60cb15e. This historical source inventory predates that merge; final-candidate route/state coverage remains open. |
| /responses/:id | Confirmation loading, saved-response readback, and missing/foreign response error; confirm visible status and keyboard navigation. | Existing journey tests cover the success route; F-14 mobile/error evidence remains open. |
| /my-responses and /my-responses/:responseId | History/detail loading, empty list, service error/retry, pagination pending/failure/retry, and foreign-response denial. | Existing history tests cover API states; targeted 375px inventory and full keyboard pass remain open. |

## Late integration rows

| Feature | Required final-candidate verification | Current status |
|---|---|---|
| F-11 anonymous mode | Anonymous answer flow, explicit mode label, privacy-safe owner summary, and per-population threshold behavior. | Merged to sprint-2-staging in PR #141 at 60cb15e (CI 48069307120 passed). F-14 branch sync 6d1878d passed exact-head CI 48089024704: 351 server tests across 30 files, 36 client tests across 7 files, 31 Chromium tests, 0 failures/skips, builds and Docker passed. Additional final-candidate route/state coverage remains open. |
| F-12 export | Supported answer types, safe CSV download, pending/error states, and identified-survey labeling. | Integrated into `sprint-2-staging` by PR #165 (merge 13da350); present in the PR #173 base 204fdede. Existing TEST-247 in `e2e/owner-export.spec.ts` covers saved identified CSV download, pending state, simulated 503 recovery, and successful download. Full final-candidate screen replay remains open. |
| F-13 analysis filters | All/section/unassigned filters, text-question selection, safe text rendering, empty/error/retry states, stale-request protection, keyboard access, and 375px overflow. | PR #162 remains separate from staging and is labeled `blocked:human` while the TEST-266 fallback/retry fixture decision is unresolved. Its prior exact-head CI passed, but no A approval or merge is recorded. This F-14 pass does not claim F-13 filters or text analysis as integrated. |
| F-14 benchmark | Measure the release candidate with 500 responses and 20 timed requests; preserve raw samples, authorization checks, and data cleanup. | Staging baseline p95 50.8087 ms is historical. The benchmark helper now supports separate 401/403/404/200 probes; TEST-284's unit fixture and RED/GREEN are recorded below. Actual backend probes, final 500-response measurement and scoped cleanup remain pending until the final release SHA and approved isolated local DB are available. |

## Verified test checkpoint

PR #99 T07 replacement head 80d74732724a763412e6ebb5670c88c1fd03ef2b (product source 2268953) was tested by exact-head CI run 48066511193 against staging b108a2b570e0ff901e11c4faaf7c9f66ec7cf101, then merged to staging as 9763f7fc2c76d7a1d3e6d9fa509d575287794e84. The run passed 342 server tests across 29 files, 36 client tests across 7 files, and 27 Chromium tests; server/client builds and Docker passed; 0 failures and 0 skips. Separate staging-baseline benchmark evidence recorded a 50.8087 ms nearest-rank p95 over 20 valid requests on 500 respondents, with cleanup verified. These results describe the T07 baseline only; they do not close the pending rows above or establish the final integrated candidate.

## T14 new-survey mobile-state checkpoint

Exact-head CI 48072589783 tested F14 branch head 80cd779 and passed 342 server tests across 29 files, 36 client tests across 7 files, and 30 Chromium tests; 0 failures and 0 skips. Both builds and the Docker image passed. The full browser command was npm run test:e2e -- --reporter=line.

New TEST-286/287 cases cover a held course read that is released to the real API, a simulated 503 course-service alert, and a keyboard-triggered create request held pending then released to the real server. The real server returns 400 for a whitespace-only title; the test verifies visible field feedback, aria-describedby, preserved input, and controls within the 375px viewport. The evidence is in new-survey-mobile-states.md. No product code changed.

These checks cover the current staging baseline; complete late-feature and final-release screen verification remains pending.

## Next checks

After each late feature merges into staging, rerun the route inventory at 375 CSS px with meaningful long titles/text and stable page states. Record each test ID, exact candidate commit, command, counts, failures/skips, and evidence path. Keep untested or unavailable rows explicitly pending; do not claim NFR-07 or NFR-10 complete until every final route has candidate-specific results.

## Current staging sync and F-11 checkpoint — 8 December 2026

Current `sprint-2-staging` is `60cb15e86569dc24b5110ed0386fbe6ed45514fc`, which merges the reviewed F-11 PR #141. F-14 branch merge commit `6d1878dda91076dac070b3f6c25464132b111d9c` synced that staging head without conflicts. Exact CI run 48089024704 passed 351 server tests across 30 files, 36 client tests across 7 files, and 31 Chromium tests; 0 failures and 0 skips. Both builds and Docker passed. The browser command was `npm run test:e2e -- --reporter=line`.

This verifies the F-14 checks against the current F-11 staging baseline. It does not close F-14's full route/state inventory, the pending F-12/F-13 integrations, final-main T23 benchmark, deployed checks, or human UAT.

## Candidate checkpoint — 9 December 2026

The current integration branch used by the F-14 candidate is sprint-2-staging at bbedaac1ba66bc4f92b0aede6763150e9a4ff04b, including the merged F-12 integration, F-11, and responsive owner list/detail fixes #166 and #168. PR #163 was merged as 62ba6189c26b6fcdc6741ea79ea03e4d62d96434; its earlier inventory is historical. F-13 PR #162 remains separate, open, and labeled blocked:human; its identified fallback fixture question awaits B's human decision.

PR #169 head 781fea5c1c156778546d2b6aa550197ed4444048 was tested by exact CI run 48129189860 on merge candidate 00bc62c8e2e03be42773fc494c835f95f353dddd against staging bbedaac1ba66bc4f92b0aede6763150e9a4ff04b. Server: 355 passed across 30 files. Client: 36 passed across 7 files. Chromium: 39 passed, 1 failed, 0 skipped. Both builds and artifact retention passed; Docker was skipped after the browser failure. The full browser command was npm run test:e2e -- --reporter=line.

The test-only PR covers draft editing, saved-response confirmation, login and the respondent list at 375x812. Its mocked respondent-list test uses a synthetic 120-character title and recorded RED overflow of 687/298/42 CSS px at widths 375/768/1280 (run 48135329241). A reviewed #98 scope change authorized the fix in client/src/pages/respondent/SurveyListPage.tsx. Product commit 159108cc added min-width:0 and text-break without clipping or truncation; exact CI 48138299042 passed 355 server, 36 client and 40 Chromium tests, with builds, artifact retention and Docker. Green evidence is in respondent-list-green.txt.

The respondent-list fixture is mocked, not persisted. Separately scoped #170 uses a real persisted synthetic TEXT response. Final integrated route coverage, benchmark, deployment checks and human UAT remain open.

## Respondent and owner state expansion — 9 December 2026

PR #172 adds four test-only TEST-285/286/287 cases to `e2e/hardening.spec.ts` on top of the current staging head `7954f7e767af46f65523d7ad31580aa9f4d085d9`. At exact head `364a5e5ac6c4f0df0528c46422216360522d8219`, CI 48163103588 passed 355 server tests across 30 files, 36 client tests across 7 files, and 45 Chromium tests; zero failures or skips. Prisma generation, migrations, synthetic seeding, both builds, browser evidence retention and Docker passed.

The additional 375x812 checks cover identified-answer loading, read error, pending/failed submit, retained answers, keyboard completion and recovery; lifecycle-history loading, error, keyboard retry and empty state; respondent-history pagination pending/error/retry with both rows preserved; and owner-detail loading, error, keyboard Back and recovery. RED and GREEN records are `history-pagination-red.txt` and `history-pagination-green.txt`.

This does not complete the final route/state inventory. F-13 remains outside staging while PR #162 is blocked on the TEST-266 retry-fixture human decision. Final release-candidate 375px replay, final-main benchmark and independent UAT remain pending.


Two further TEST-285/286 checks were added after the 364a5e5 passing checkpoint: root redirect and unknown route, plus signed-out/wrong-role redirects to an allowed page, all at 375x812. They are test-only; the new exact-head CI result is pending and these cases are not included in the 45-browser-test count above.


A further TEST-285/287 case checks the long-title anonymous answer form and receipt at 375x812, keyboard rating/submission, and no identified response URL/timestamp. CI 48167532669 on 55d1325 had 47 Chromium passed, 1 failed, 0 skipped. The test-only list-navigation follow-up failed parsing at 8b6a820 (CI 48169929194) and on evidence-only head cac9c2 (CI 48171297648); both malformed-regex outputs are in anonymous-mobile-followup-red.txt. Exact CI 48171541387 on b610f85 passed the regex and 47 browser tests, but one failed because the test navigated before signIn finished; it remained on /login. That RED is saved before adding a post-login URL wait. The current test now waits for /surveys after signIn before using the survey link; exact-head CI is pending. No product defect is established.

## Anonymous respondent mobile check — exact CI update, 9 December 2026

This update supersedes the two earlier pending statements above for the root/unknown-route, signed-out/wrong-role and anonymous respondent cases. Exact-head CI 48172954781 tested `d8fa40f38cdf4af571455923c262d7abc1e89cdb`: 355 server tests across 30 files, 36 client tests across 7 files and 48 Chromium tests passed, with zero failures or skips. Migrations, both builds, browser-evidence retention and Docker passed. The anonymous 375x812 case now completes sign-in, follows the respondent-list link, completes rating and submission by keyboard, and verifies the privacy-safe confirmation. See `anonymous-mobile-green.txt` for the run record. Other rows in this inventory remain open until replayed on the final integrated release candidate; this checkpoint does not claim full NFR-07/NFR-10 acceptance, final-main benchmark, deployment checks or human UAT.


Follow-up exact-head CI 48174474977 on evidence commit `b4e572915a884af52062ed9c0aa9e9d7fb2bb3bd` passed 355 server tests across 30 files, 36 client tests across 7 files and 48 Chromium tests, with zero failures or skips; migrations, builds, browser-evidence retention and Docker passed. This is an exact-head check for the preceding inventory/evidence update, not completion of the other pending final-candidate rows.


## Latest integrated checkpoint — 9 December 2026

The PR #173 candidate starts from `sprint-2-staging` at `204fdede0c3f0b9c4680f1bf3c605ba9de41c6be`, which includes the integrated F-12 export and the preceding F-14 owner/response state checks. The route matrix above now records the F-12 TEST-247 coverage and the 375px stale-edit check added by PR #173. F-13 remains outside staging under the human blocker on TEST-266.

Exact-head CI run 48199791291 tested PR #173 evidence head `1a60c67a529bf7e7795dce081f737fd9b760bc93` over that base. Server tests: 355 passed across 30 files. Client tests: 36 passed across 7 files. Chromium: 49 passed, 0 failed, 0 skipped; the TEST-285/286 stale-edit case at 375x812 passed. Prisma generation, all seven migrations, synthetic account seeding, both builds, browser-evidence retention and Docker passed. The earlier exact-head CI 48181743008 had one unrelated existing TEST-150/151 sign-in timeout; that run is recorded in `stale-edit-ci-failure-481817.txt`, and the evidence-head rerun is in `stale-edit-green-481997.md`.

PR #173 later merged into `sprint-2-staging` on 9 December as `e2fb0df070652b83a0c492038c21d2e83090c6ae`. PR #174's evidence-only commit `ef242d96ee845f266ebf4eedecc1098e0a9f67ed` passed exact-head CI 48208451604, as recorded in `dense-editor-green.md`; TEST-284's later RED/GREEN sequence is below. This checkpoint does not claim full NFR-07/NFR-10 acceptance, final-main benchmark, deployment checks or human UAT.


## Dense editor mobile baseline — 9 December 2026

PR #173 merged into `sprint-2-staging` as `e2fb0df070652b83a0c492038c21d2e83090c6ae`. PR #174 adds a test-only TEST-285 check for a synthetic draft with 20 rating questions and 112-character prompts. At 375x812 and 1280x812 it checks document overflow and the heading, first/last prompt, Save and Cancel bounds, and saves full-page screenshots.

Exact-head CI [48206922820](https://github.com/Punge089/classpulse/actions/runs/48206922820) tested PR head `526ec6e1a8bdb42492f9969bc8254f4f8babc776` over staging `e2fb0df070652b83a0c492038c21d2e83090c6ae`, with merge candidate `40663759a635bca60749462d423c749d35d3c3be`. It passed 355 server tests across 30 files, 36 client tests across 7 files, and 50 Chromium tests; 0 failures or skips. Prisma generation, all seven migrations, synthetic seeding, both builds, browser evidence retention and Docker passed. The full result is in `dense-editor-green.md`.

The evidence/inventory/AI-use commit `ef242d96ee845f266ebf4eedecc1098e0a9f67ed` passed exact-head CI 48208451604: 355 server tests across 30 files, 36 client tests across 7 files, and 50 Chromium tests, with no failures or skips; migrations, builds, evidence retention and Docker passed. TEST-284's later RED and GREEN progression is recorded in the next section. The dense-editor check does not finish the full route/state inventory, integrated release-candidate replay, final-main benchmark, deployment checks or independent human UAT.


## TEST-284 authorization probe tool update — 9 December 2026

The benchmark helper in `tools/performance/summary-benchmark.mjs` now supports separate no-session, student, foreign-owner and owner requests before warmup/timing, checks the expected HTTP statuses `401/403/404/200`, and validates the owner response body without exposing it. Probe calls do not use the sample clock. The final benchmark invocation must pass distinct, real fixture cookies for the student and foreign owner.

Test-only commit `4ef0976cdb9eca35b20a3cf6f5dd4b94c57f95da` produced a meaningful RED: CI [48209486642](https://github.com/Punge089/classpulse/actions/runs/48209486642) failed TEST-284 because the current helper issued owner-only `200` requests instead of the four required probes. RED output is `access-probes-red.txt`; it was committed before the tool change.

Implementation commit `173923d9294d242181d9d338aea65ea6cfea2790` passed exact-head CI [48210276550](https://github.com/Punge089/classpulse/actions/runs/48210276550) over staging `e2fb0df070652b83a0c492038c21d2e83090c6ae` (merge candidate `c209f59dd24340a6a61a30c381bd98b29ae66c7d`). Server: 356 tests across 30 files; client: 36 across 7 files; Chromium: 50 tests; 0 failures or skips. Prisma generation, seven migrations, synthetic seeding, both builds, browser evidence retention and Docker passed. The exact command/count record is `access-probes-green.txt`.

CI's TEST-284 test injects HTTP responses to verify the request order, expected statuses, owner-summary correctness and timing exclusion. It is a unit test of the benchmark tool, not an observation of the live backend authorization responses. The actual 401/403/404/200 probes, final-release 500-response measurement, raw environment evidence, scoped cleanup and independent UAT remain pending.
