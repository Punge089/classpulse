# F-12 v1.3 local GREEN

- Contract `f1a2ec2` and B C3 in #138 comment 7522634926. The test-only RED and its saved output are in `0162624`.
- Tested staging baseline `62ba618` with the implementation and test tree `f76fde6870608dbceeffe2765d204d8d969d5535` before adding this evidence and the AI-use record. The working checkout used a disposable PostgreSQL database with seven migrations and synthetic fixtures.
- Server `npm test`: 355 passed across 30 suites. Client `npm test`: 36 passed across 7 suites. Chromium `npm run test:e2e -- --reporter=line`: 32 passed. Zero failures and skips across all three suites.
- Server and client `npm run build` passed.
- Checks covered the identified mixed-type export, spreadsheet formula protection, header-only and oversize cases, repeatable-read concurrency, anonymous threshold and exact aggregate projection, role/ownership denials, and browser download/retry.
- GitHub CI, peer review, the shared F-13 staging integration and release UAT remain pending.
