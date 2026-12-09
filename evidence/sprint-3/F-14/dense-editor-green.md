# TEST-285 dense editor mobile and desktop — GREEN

Date: 9 December 2026  
Owner: Papangkorn Jitvoottikrai (B/book6349), assisted by Codex GPT-6  
Test commit: `526ec6e1a8bdb42492f9969bc8254f4f8babc776`  
Staging base: `e2fb0df070652b83a0c492038c21d2e83090c6ae`  
Exact-head CI: [48206922820](https://github.com/Punge089/classpulse/actions/runs/48206922820)  
CI merge candidate: `40663759a635bca60749462d423c749d35d3c3be`

The test created one synthetic draft with 20 rating questions and 112-character prompts. It checked page overflow and the heading, first/last prompt, Save and Cancel bounds at 375x812, then repeated the checks at 1280x812. Both full-page screenshots were retained in artifact `lab7-browser-40663759a635bca60749462d423c749d35d3c3be`.

Commands and results from the exact-head CI run:

- `npx prisma generate` passed.
- `npx prisma migrate deploy` applied all 7 migrations; `npm run prisma:seed` completed for the synthetic CI accounts.
- Server `npm test`: 355 passed across 30 files, 0 failed or skipped.
- Client `npm test`: 36 passed across 7 files, 0 failed or skipped.
- Server and client `npm run build` passed.
- `npm run test:e2e -- --reporter=line`: 50 passed, 0 failed, 0 skipped; the new dense-editor check passed.
- `docker build --tag classpulse-ci:ci .` passed.
- Browser evidence retention passed.

This was a test-only baseline check. No RED or product defect is claimed, and no application source, API, schema, or migration changed. This run does not complete the full final-candidate NFR-07/NFR-10 replay, the final-main benchmark, deployment checks, or independent human UAT.

The evidence-only commit `ef242d96ee845f266ebf4eedecc1098e0a9f67ed` passed exact-head CI 48208451604: 355 server tests, 36 client tests, 50 Chromium tests, and no failures or skips. That run also verified this record, the AI-use update and inventory update. Subsequent TEST-284 work is recorded in `access-probes-red.txt` and `access-probes-green.txt`.
