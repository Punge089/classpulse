# F-13 compatibility hardening green evidence

- Tested behavior commit: `acacc2516480203bcb72fe2c84892a0d07db1a5b`
- GitHub Actions run: [48089748528](https://github.com/Punge089/classpulse/actions/runs/48089748528), pull request #162, exact tested head; conclusion: success.
- Server `npm test`: 358 passed across 31 test files; 0 failed, 0 skipped.
- Client `npm test`: 36 passed across 7 test files; 0 failed, 0 skipped.
- Browser `npm run test:e2e -- --reporter=line`: 29 passed; 0 failed, 0 skipped.
- Server and client `npm run build` passed. Docker image build passed.
- The run includes TEST-265 at anonymous submission counts 0, 4, and 5; TEST-266 successful anonymous legacy-summary fallback without a stale error alert; and TEST-285/286 loading, visible 503 error/retry, zero-count recovery, empty results, and CSV notice at 375px.

This is the green result for the F-13 behavior head. The evidence file is added afterward as a documentation-only change; final-head CI is required for the PR review handoff.