# F-14 AI use and review record

## A-owned T07 baseline PR #99

Bannasorn Thongkorn (A/Punge089) used Codex GPT-6.1 Sol and Codex GPT-6 for the original F-14 measurement contract, benchmark and responsive baseline. The independent C3 is recorded on Issue #98; the PR history retains the original fixture, sample vectors, RED/GREEN evidence and scope.

A used Codex GPT-6.2 Sol to sync the baseline to current Sprint 3 staging, rerun the disposable HTTP benchmark, extend current-candidate browser checks and record results and remaining release dependencies. The work used synthetic accounts and local isolated PostgreSQL, with no application source or migration changes.

Papangkorn Jitvoottikrai (B/book6349) reviewed PR #99 at `2268953edf7fd7f498dd642eecf4280391941dd2` and requested candidate evidence in review 6240813066. After A added the staging-baseline benchmark and browser evidence at `80d74732724a763412e6ebb5670c88c1fd03ef2b`, B checked exact-head CI 48066511193: 342 server, 36 client and 27 Chromium tests passed; 0 failures/skips; builds and Docker passed. B's approval 6241360922 superseded the earlier request for changes, and B merged PR #99 using merge commit `9763f7fc2c76d7a1d3e6d9fa509d575287794e84` on 8 December 2026. This is the T07 staging-baseline handoff. The late-feature final screen/state replay and final-main benchmark remain T14/T23 work under #159.

## B-owned T14 source inventory

Papangkorn Jitvoottikrai (B/book6349) used Codex GPT-6 to review the F-14 source routes at staging `b108a2b` and draft `ui-state-inventory.md`. The inventory distinguishes source-visible existing states from unverified and pending F-11/F-12/F-13 and release-candidate checks. It does not claim browser verification or product readiness. B's PR #163 is a draft source-review checkpoint and awaits A's review.

B then used Codex GPT-6 to add three test-only Playwright cases in `e2e/hardening.spec.ts`: new-survey course loading, a simulated course-service error, and keyboard submission pending plus actual server validation/field feedback at 375 CSS px. No product code changed. Exact-head CI 48072589783 tested B test commit 80cd779: 342 server tests across 29 files, 36 client tests across 7 files, and 30 Chromium tests passed; 0 failures/skips; both builds and Docker passed. The saved result is in new-survey-mobile-states.md.

## Remaining evidence and human work

The complete integrated 375px/keyboard and screen-state replay, final-main T23 benchmark, deployed checks and independent human UAT remain open. A and B must perform their assigned human acceptance and submission steps themselves.


## F-14 #170 exact-head GREEN record

B, assisted by Codex GPT-6, added Bootstrap text-break to the saved TEXT answer in ConfirmationPage.tsx after the committed RED. Exact PR head 8c2d9318a9c98ab6f3ab485677a4a881d7f87fb8 passed CI run 48136031863: 355 server tests across 30 files, 36 client tests across 7 files, 37 Chromium tests, 0 failures and 0 skips; both builds, artifact retention and Docker passed. The persisted 500-character answer test verifies viewport overflow <=1px and content bounds at 375/768/1280 CSS px, then confirms keyboard focus and return navigation. The detailed result is in responsive-confirmation/red.txt. No API, schema or migration changed. A's review and human UAT remain pending.
