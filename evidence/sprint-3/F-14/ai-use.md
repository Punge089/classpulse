# F-14 AI use and review record

## A-owned T07 baseline PR #99

Bannasorn Thongkorn (A/Punge089) used Codex GPT-6.1 Sol and Codex GPT-6 for the original F-14 measurement contract, benchmark and responsive baseline. The independent C3 is recorded on Issue #98; the PR history retains the original fixture, sample vectors, RED/GREEN evidence and scope.

A used Codex GPT-6.2 Sol to sync the baseline to current Sprint 3 staging, rerun the disposable HTTP benchmark, extend current-candidate browser checks and record results and remaining release dependencies. The work used synthetic accounts and local isolated PostgreSQL, with no application source or migration changes.

Papangkorn Jitvoottikrai (B/book6349) reviewed PR #99 at `2268953edf7fd7f498dd642eecf4280391941dd2` and requested candidate evidence in review 6240813066. After A added the staging-baseline benchmark and browser evidence at `80d74732724a763412e6ebb5670c88c1fd03ef2b`, B checked exact-head CI 48066511193: 342 server, 36 client and 27 Chromium tests passed; 0 failures/skips; builds and Docker passed. B's approval 6241360922 superseded the earlier request for changes, and B merged PR #99 using merge commit `9763f7fc2c76d7a1d3e6d9fa509d575287794e84` on 8 December 2026. This is the T07 staging-baseline handoff. The late-feature final screen/state replay and final-main benchmark remain T14/T23 work under #159.

## B-owned T14 source inventory

Papangkorn Jitvoottikrai (B/book6349) used Codex GPT-6 to review the F-14 source routes at staging `b108a2b` and draft `ui-state-inventory.md`. The inventory distinguishes source-visible existing states from unverified and pending F-11/F-12/F-13 and release-candidate checks. It does not claim browser verification or product readiness. B's PR #163 was merged to sprint-2-staging on 8 December as merge commit 62ba6189c26b6fcdc6741ea79ea03e4d62d96434 after A's review and exact-head CI 48090899900. Its source inventory remains historical; this later checkpoint records the newer integration state.

B then used Codex GPT-6 to add three test-only Playwright cases in `e2e/hardening.spec.ts`: new-survey course loading, a simulated course-service error, and keyboard submission pending plus actual server validation/field feedback at 375 CSS px. No product code changed. Exact-head CI 48072589783 tested B test commit 80cd779: 342 server tests across 29 files, 36 client tests across 7 files, and 30 Chromium tests passed; 0 failures/skips; both builds and Docker passed. The saved result is in new-survey-mobile-states.md.

## Remaining evidence and human work

The complete integrated 375px/keyboard and screen-state replay, final-main T23 benchmark, deployed checks and independent human UAT remain open. A and B must perform their assigned human acceptance and submission steps themselves.

## B-owned T14 candidate tests and respondent-list RED

Papangkorn Jitvoottikrai (B/book6349), assisted by Codex GPT-6, added four test-only Playwright checks to e2e/hardening.spec.ts on PR #169: edit loading/error/save, confirmation loading/error/navigation, login pending/error, and a 375px respondent list with an unbroken title. No application source, API, schema or migration changed.

At PR head 781fea5c1c156778546d2b6aa550197ed4444048 over staging bbedaac1ba66bc4f92b0aede6763150e9a4ff04b, exact CI run 48129189860 tested merge candidate 00bc62c8e2e03be42773fc494c835f95f353dddd. Server passed 355 tests across 30 files; client passed 36 across 7 files; Chromium passed 39 of 40 with one failure and zero skips. Both builds and artifact retention passed; Docker was skipped after the browser failure. The expected RED is TEST-285: at 375px the synthetic 120-character title yields documentElement.scrollWidth - clientWidth = 687px, exceeding the <=1px criterion. Full run details are in respondent-list-red.txt.

The local Playwright command could not start in this worktree because the package is not installed; this is separate from the completed CI run. The CI test uses a synthetic mocked list response, not persisted database data. A separately scoped issue is required before changing the page source.


## Expanded TEST-285 RED record

B, assisted by Codex GPT-6, extended the test-only respondent-list check after A approved the scoped SurveyListPage.tsx correction in #98 comment 7527297812. Exact CI run 48135329241 tested test head a67b0bf8cf7537e827492e9346ac5f3d9f2a026b on merge candidate b7b30ce1353a8853cb5c4cf70e09c92e701c8edf. It passed 355 server and 36 client tests; Chromium passed 39, failed 1, skipped 0; builds and artifact retention passed; Docker skipped after the expected browser failure. The mocked 120-character row measured 687/298/42px overflow at 375/768/1280px. Keyboard focus and Enter navigation passed. No product source changed before this RED. Full output is in respondent-list-red.txt.


## Respondent-list GREEN

After the committed test-only RED, B used Codex GPT-6 to add min-width:0 to the row content and Bootstrap text-break to the respondent title link in SurveyListPage.tsx. Product source commit 159108cc2344b22029e97e84baa43f970b8b3698 passed exact CI run 48138299042: 355 server tests across 30 files, 36 client tests across 7 files and 40 Chromium tests, zero failures or skips; builds, artifact retention and Docker passed. TEST-285 verified the full 120-character title, course/mode, closing time, Submitted badge, 375/768/1280 CSS px bounds and keyboard focus/Enter navigation. The synthetic list fixture is mocked; no persisted fixture is claimed. Numeric green viewport measurements were not printed and are not fabricated. Details are in respondent-list-green.txt.

## F-14 #170 exact-head GREEN record

B, assisted by Codex GPT-6, added Bootstrap text-break to the saved TEXT answer in ConfirmationPage.tsx after the committed RED. Exact PR head 8c2d9318a9c98ab6f3ab485677a4a881d7f87fb8 passed CI run 48136031863: 355 server tests across 30 files, 36 client tests across 7 files, 37 Chromium tests, 0 failures and 0 skips; both builds, artifact retention and Docker passed. The persisted 500-character answer test verifies viewport overflow <=1px and content bounds at 375/768/1280 CSS px, then confirms keyboard focus and return navigation. The detailed result is in responsive-confirmation/red.txt. No API, schema or migration changed. A's review and human UAT remain pending.

## F-14 respondent answer-form state coverage

B, assisted by Codex GPT-6, added four test-only Playwright cases in `e2e/hardening.spec.ts` on follow-up branch `feature/98-f14-hardening-states`. They check a 375px identified answer form's held loading state, simulated 503 read error, keyboard rating selection and submission, simulated pending/503 response with answer retention, and successful real retry; owner lifecycle history's held loading state, simulated 503 error, keyboard retry, and empty state; response-history pagination's pending/error/retry states with both saved rows preserved; and owner survey detail loading, simulated service error, keyboard return and recovery. No product source, API, schema or migration changed. Exact-head CI was pending at this first commit. Run 48158086450 on `41f93ca` then passed 355 server tests across 30 files and 36 client tests across 7 files, but Chromium had 43 passed, 1 failed, 0 skipped: the response-history pagination fixture timed out because the route matcher omitted the `?cursor=` query present in the client request. The exact RED output is `history-pagination-red.txt`; commit `26b7d09` saved it before the test-only route correction at `1819ea67fbcb80d7b492ac8a3626c62240555dac`. Exact-head CI 48160474199 on `1819ea6` passed 355 server, 36 client and 45 Chromium tests, with zero failures or skips; migrations, both builds, browser evidence retention and Docker passed. Local Playwright was not run because the worktree has no installed dependencies or `server/.env.test`. No product source, API, schema or migration changed.


B, assisted by Codex GPT-6, added two further test-only TEST-285/286 cases in `e2e/hardening.spec.ts`: root-to-login plus unknown-route layout, and signed-out/wrong-role redirects to an allowed page, all at 375x812. No application source changed. Exact-head CI for these additions is pending; no result is claimed.


B, assisted by Codex GPT-6, added TEST-285/287 anonymous-answer coverage at 375x812: long title, mode notice, keyboard rating/submission and privacy-safe receipt. RED runs 48167532669 on 55d1325 and 48169607189 on evidence-only 0e75aac each had 47 Chromium passed, 1 failed, 0 skipped: the anonymous banner was absent after direct URL navigation. Follow-up CI 48169929194 on 8b6a820 and 48171297648 on evidence-only cac9c2 both failed before browser tests due to a malformed URL regex; neither has a browser count. CI 48171541387 on b610f85 and evidence-only CI 48172812331 on 6ddb78d each had 47 Chromium passed, 1 failed, 0 skipped: the respondent remained on /login because the test started its next navigation before the sign-in redirect completed. RED output for the navigation/parser follow-ups is saved in `anonymous-mobile-followup-red.txt` before the test-only correction. Exact-head CI 48172954781 tested `d8fa40f38cdf4af571455923c262d7abc1e89cdb` and passed 355 server tests across 30 files, 36 client tests across 7 files, and all 48 Chromium tests, with zero failures or skips; migrations, both builds, browser-evidence retention and Docker passed. The browser test now waits for the `/surveys` sign-in redirect before locating the respondent-list link, opens the long-title anonymous survey, completes keyboard rating/submission, and checks the privacy-safe receipt. Exact evidence is in `anonymous-mobile-green.txt`. No product defect or product source change is claimed; final integrated replay, benchmark, release checks and independent human UAT remain open.

Follow-up exact-head CI 48174474977 tested evidence commit `b4e572915a884af52062ed9c0aa9e9d7fb2bb3bd`: server 355 across 30 files, client 36 across 7 files and Chromium 48, zero failures/skips; migrations, both builds, browser-evidence retention and Docker passed. This also verified the committed GREEN record and inventory update.


## B-owned stale-edit mobile baseline — PR #173

Papangkorn Jitvoottikrai (B/book6349), assisted by Codex GPT-6, added one test-only TEST-285/286 Playwright case in `e2e/hardening.spec.ts`. At 375x812 it submits an edit with the keyboard, injects a realistic stale-version 409, verifies the conflict message and retained unsaved prompt, and checks that the controls remain usable. No application source changed.

The first exact-head CI run 48181743008 on test commit `64d990f62a5c53523a09a787669851adf2761632` passed 355 server tests across 30 files and 36 client tests across 7 files; Chromium had 48 passed, 1 failed and 0 skipped. The unrelated failure was existing TEST-150/151 timing out in `signIn` while waiting for the Email label. The new stale-edit case ran and passed; the failure record is `stale-edit-ci-failure-481817.txt`.

Evidence-only head `1a60c67a529bf7e7795dce081f737fd9b760bc93` was rerun as exact-head CI 48199791291 over staging `204fdede0c3f0b9c4680f1bf3c605ba9de41c6be`: server 355/30 files, client 36/7 files, Chromium 49 passed, 0 failures/skips; migrations, synthetic seeding, builds, browser-evidence retention and Docker passed. The saved run summary is `stale-edit-green-481997.md`. PR #173 later merged into `sprint-2-staging` as `e2fb0df070652b83a0c492038c21d2e83090c6ae`. Final integrated-candidate replay, final-main benchmark, deployment checks and independent human UAT remain open.


## B-owned dense editor baseline — PR #174

Papangkorn Jitvoottikrai (B/book6349), assisted by Codex GPT-6, added a test-only TEST-285 Playwright check in `e2e/hardening.spec.ts`. It creates a synthetic 20-question rating draft with 112-character prompts and checks viewport overflow, heading, first/last prompt and Save/Cancel bounds at 375x812 and 1280x812, retaining full-page screenshots. No application source, API, schema or migration changed; no RED or product defect is claimed.

Exact-head CI 48206922820 tested PR head `526ec6e1a8bdb42492f9969bc8254f4f8babc776` over staging `e2fb0df070652b83a0c492038c21d2e83090c6ae` (merge candidate `40663759a635bca60749462d423c749d35d3c3be`). Server passed 355 tests across 30 files; client passed 36 across 7 files; Chromium passed 50 tests, with zero failures or skips. Migrations, both builds, browser evidence retention and Docker passed. The detailed result is `dense-editor-green.md`, with screenshots in the retained browser artifact.

The evidence-only commit `ef242d96ee845f266ebf4eedecc1098e0a9f67ed` passed exact-head CI 48208451604: 355 server, 36 client and 50 Chromium tests, with zero failures or skips; migrations, builds, retained browser evidence and Docker passed. PR #174 then added TEST-284's committed RED and the authorization-probe helper. Full integrated-candidate replay, final-main benchmark, deployment checks and independent human UAT remain pending.


## B-owned TEST-284 summary access probes — PR #174

B, assisted by Codex GPT-6, added the test-only regression at `4ef0976cdb9eca35b20a3cf6f5dd4b94c57f95da`. Exact CI 48209486642 found 1 failing TEST-284 and 355 passing server tests. The failure showed the helper sent owner-only `200` requests rather than the required ordered `401/403/404/200` probes. The failing test and sanitized RED output were committed as `c1b30b30fe521b018c2e14b18af32080f879b85f` before implementation.

B then changed only `tools/performance/summary-benchmark.mjs` in commit `173923d9294d242181d9d338aea65ea6cfea2790`. Exact-head CI 48210276550 tested merge candidate `c209f59dd24340a6a61a30c381bd98b29ae66c7d`: 356 server tests across 30 files, 36 client tests across 7 files and 50 Chromium tests passed, with zero failures or skips. Prisma generation, migrations, synthetic seeding, builds, artifact retention and Docker passed. The detailed result is `access-probes-green.txt`.

The TEST-284 unit fixture injects HTTP statuses and verifies request construction, ordering, owner-body correctness and exclusion from timing. It does not claim actual backend probe results. No application source, API, schema or migration changed. The final release benchmark, real access probes, local fixture setup/cleanup and independent UAT remain pending.
