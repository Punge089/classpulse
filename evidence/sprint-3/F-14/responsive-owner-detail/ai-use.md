# F-14 owner-detail AI use

- Student B (`book6349`) owns the F-14 follow-up, authored the test and implementation, and is accountable for the result. Codex GPT-6 assisted with reviewing the issue scope, designing the real-persistence viewport regression, interpreting CI output, implementing the scoped Bootstrap wrapping utility, and recording test evidence.
- The test-only regression and its corrected exact-120-character fixture were committed before product code. RED evidence is in `first-red.txt`. An intermediate exact-head run found a test-only text-locator mismatch; that assertion was corrected before final verification.
- Product fix: `b8095a00cc8a04d932c5beac240449d3b8eb691b`. Exact tested candidate head: `ca854b995b4568f2d9e0b3c519f3739789043213`, run [48119300185](https://github.com/Punge089/classpulse/actions/runs/48119300185): server 355, client 36 and browser 35 passed, with 0 failures or skips; builds, migrations and Docker passed. See `green.md`.
- Student A (`Punge089`) raised #167 and is the requested independent reviewer. No A review or approval is claimed yet.
- AI-assisted commits include `Co-Authored-By: Codex GPT-6 <codex@openai.com>`.
