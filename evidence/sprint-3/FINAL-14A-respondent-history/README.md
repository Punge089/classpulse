# FINAL-14A respondent history mobile regression

- Scope: Issue #183; synthetic browser fixtures only; viewport 375 × 812 CSS px.
- Base commit: `eb124b238fe6a24e653dfaebe0933b91d0ef79c3` (`origin/sprint-2-staging`). Record the final tested commit in the PR handoff after committing.
- RED: `npm run test:e2e -- --grep 'FINAL-14A respondent history'` failed before product changes. The history document measured 375 px client width and 1299 px scroll width (924 px overflow), exceeding the 1 px limit. Full output: `red-run.txt`.
- GREEN: the same focused test passed 1/1. `green-widths.json` records client/scroll widths of 375/375 on `/my-responses`, saved-response detail, and detail after reload (0 px overflow each).
- The browser regression checks the complete unbroken 120-character title, course/mode/status details, full 500-character text answer after reload, keyboard activation of the title link, and keyboard return control.
- Client tests: `npm test --prefix client` — 7 files, 36 tests passed, no skips. Output: `client-tests.txt`.
- Client build: `npm run build --prefix client` passed. Server Prisma client generation and `npm run build` under `server/` passed.
- Full server/database and Docker CI were not run locally. Exact-head GitHub CI is required after the PR is opened; its result must be checked before handoff.
