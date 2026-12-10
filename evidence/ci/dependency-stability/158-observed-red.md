# Observed TEST-179 failure (retained before synchronization fix)
PR #158 original head: 7e500cb1cec4da2efa8d443537790889f8991581
Actions run: https://github.com/Punge089/classpulse/actions/runs/46798705139
Job: 143179246172, 2026-12-02T02:58:11Z

response-history.spec.ts:7:5
TEST-179 respondent can read and revisit a saved response after survey closure
TimeoutError: locator.fill: Timeout 5000ms exceeded.
Waiting for getByLabel('Email'), at helpers.ts:20.
Browser: 1 failed, 15 passed. Docker was skipped after the browser failure.
Server: 332 passed; client: 36 passed; server/client builds and artifact upload passed.

The test clicks Logout then immediately navigates to login for another identity. The logout request and cleared authentication state must finish first. Await the logout response and visible login form while preserving all history/content assertions and the existing timeouts.
