# F-14 new-survey states at 375px

Exact test commit: 80cd779b26f0938a5a4d32b54bd89999baaca3a1
Exact CI: https://github.com/Punge089/classpulse/actions/runs/48072589783
Command in CI: npm run test:e2e -- --reporter=line
Full CI result: server 342/342 across 29 files; client 36/36 across 7 files; Chromium 30/30. Failures 0; skips 0; both builds and Docker passed.

The three new TEST-286/287 cases run at 375x812:
- Course loading is held until the accessible status is observed, then the real course request completes and the form appears.
- A simulated 503 course-list response displays a visible, readable alert without exposing a broken form.
- Keyboard submission is held in the pending state, the button is verified disabled, then the real server validates a whitespace-only title and returns 400. The test confirms the title field retains input, exposes the field message via aria-describedby, and the control/message bounds fit the viewport.

The browser tests add verification only. No application behavior or product source changed. The full F-11/F-12/F-13 integration matrix and final-release checks remain open.

## Current staging retest after F-11 merge

Tested F-14 sync commit `6d1878dda91076dac070b3f6c25464132b111d9c` against current staging `60cb15e86569dc24b5110ed0386fbe6ed45514fc`. Exact CI run 48089024704 passed 351 server tests across 30 files, 36 client tests across 7 files, and 31 Chromium tests; 0 failures and 0 skips. Server/client builds and Docker passed. Command: `npm run test:e2e -- --reporter=line`.

The new-survey mobile checks remain verification-only. F-11 is now included in staging; F-12/F-13 and the full final-candidate usability pass remain outside this checkpoint.
