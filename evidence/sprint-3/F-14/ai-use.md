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


B, assisted by Codex GPT-6, added TEST-285/287 anonymous-answer coverage at 375x812: the long survey title and anonymous-mode notice remain visible, keyboard rating and submission complete, and the saved receipt has no identified response URL or timestamp. Exact CI 48167532669 on source head 55d1325e531aed79837bd764f6e9dc39c29e6261 passed server (355/30 files), client (36/7 files), and builds, but Chromium recorded 47 passed, 1 failed, 0 skipped. The banner locator timed out after direct respondent URL navigation; raw RED output is saved in anonymous-mobile-red.txt. No product defect was established. The test-only follow-up enters through the respondent survey list and asserts the link, path, and heading before checking the banner. Evidence-only commit 0e75aac triggered CI 48169607189, which repeated the same 47/1/0 browser result. Exact-head CI 48169929194 on source head 8b6a820c47647ed3bf1a7298dbce6e78ea601094 failed before browser execution because the follow-up URL regex was malformed (“Invalid regular expression flag” at 1052:43); no browser count was produced. Both results are in anonymous-mobile-followup-red.txt. The next commit corrects only the test regex; no product defect is established.
