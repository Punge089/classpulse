F-14 TEST-285 stale-session mobile GREEN
Tested head: 752a54c12b0d37d3f5c35eadea851c624b4c2b3e
Base: sprint-2-staging 67c07168925bffdda371e0371f78f2d90211349e
Exact-head CI: 48223482522 (run 399), job 148029263126
Command/results:
- Server: npm test, 30 files / 356 tests passed.
- Client: npm test, 7 files / 36 tests passed.
- Browser: npx playwright test --reporter=line, 52 passed, including TEST-285 stale-session cookie returning 401 and redirecting to the keyboard-usable 375px sign-in page.
- No test failures or skips; no CI steps skipped. Prisma generation and migrations, synthetic seeding, builds, browser-evidence retention and Docker passed.
Local Playwright was not run because dependencies and server/.env.test are absent. The original checkout remains unchanged.