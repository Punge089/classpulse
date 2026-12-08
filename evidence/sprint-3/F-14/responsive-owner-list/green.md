# F-14 responsive owner-list GREEN

- Issue/PR: #164 / #166. Working-code PR head: `36ebfde19b0a83827c878204a163f5fd8a22c969`; base: `13da350d0ae5624f66869d9f20ec6b5257a8fcdb` (`sprint-2-staging`, including F-12).
- Exact-head GitHub Actions run [48109945502](https://github.com/Punge089/classpulse/actions/runs/48109945502), job 147631899413 (`test-and-docker`), completed successfully. Server `npm test`: 355 passed across 30 files, 0 failed, 0 skipped. Client `npm test`: 36 passed across 7 files, 0 failed, 0 skipped. Browser `npm run test:e2e -- --reporter=line`: 33 passed, 0 failed, 0 skipped. Both builds, migrations/seed and Docker completed successfully.
- The passing suite includes the saved unbroken-title, Thai-title and normal-title owner-list checks at 375, 768 and 1280 CSS px; all existing keyboard, status, metadata, anonymous-count suppression and New survey checks passed.
- The test-first RED is preserved at `first-red.txt`, from run [48104578929](https://github.com/Punge089/classpulse/actions/runs/48104578929). That run had 31 browser passes and the new regression failed at all three viewport widths; no tests were skipped.
- CI dependencies were not installed locally; the verified evidence is the GitHub Actions run above. The evidence-only follow-up commit is subject to its own exact-head CI before the PR is handed off.
