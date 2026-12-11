# NFR-07 empty-course regression: RED

Base: ae101e707d40a7d370708bfd897d297837e19a2b (sprint-2-staging).
The client, server and browser suite match the assessed tag bdc4482 before this test.
Environment: Chromium at 375 x 812, seeded disposable localhost PostgreSQL 18.
The browser receives a valid empty course array via request interception.

Command: npm run test:e2e -- e2e/owner-survey.spec.ts --grep NFR-07 --reporter=line

Observed test failure:

    Error: Timed out 5000ms waiting for expect(locator).toBeVisible()
    Locator: getByRole('status').filter({ hasText: 'No courses are assigned to your account.' })
    Expected: visible
    Received: <element(s) not found>

Outcome: 0 passed, 1 failed, 0 skipped. The failure occurs at the missing
notice assertion. The application is unchanged in this commit.
