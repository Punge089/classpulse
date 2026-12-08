# F-11 verification

Issue [#140](https://github.com/Punge089/classpulse/issues/140), PR [#141](https://github.com/Punge089/classpulse/pull/141). The original and expanded RED runs are in `first-red.txt` and `first-red-run.json`.

The implementation head `38159296b812097e351a5db770a541d3d1880ddb` ran against staging `d8b291e115f48e1e52593bb37de0634dce176e0e` in [CI 48052557783](https://github.com/Punge089/classpulse/actions/runs/48052557783). CI checked out `6aae85a2b07febee1518a2e06ea95d5dca488c45`.

| Command | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| `npm test` in server | 341 | 0 | 0 |
| `npm test` in client | 36 | 0 | 0 |
| `npm run test:e2e -- --reporter=line` in the repository root | 17 | 0 | 0 |

The migration, both builds and Docker build passed. Local targeted tests on a disposable, migrated database passed 9 API checks and one Chromium check before the lifecycle follow-up.

The stronger lifecycle guard at `0b949314d3837135d2ea42a6a044942b2b07e9e7` was verified with `npm test -- tests/api/anonymousMode.test.ts` from `server` on a fresh loopback PostgreSQL 18.4 instance. Result: **9 passed, 0 failed, 0 skipped**. The same test at `670df99` failed when a publish request with a mode field incorrectly returned 200. The fixed route rejects that field after the ownership check on publish, close and reopen. The staging sync at `262e003` changed ancestry only.

`migration-preservation.json` pairs the historical and post-migration synthetic row counts/fingerprints. The rehearsal included a saved identified response and rating and verified zero anonymous backfill.

The owner summary suppresses numeric results below five and reads whole-survey answers above the threshold. The respondent sees an anonymous participation marker with no answer link or time. Reviewed F-12/F-13 follow-ups control export and analysis. Timing inference by a privileged infrastructure observer and identity voluntarily written into anonymous free text remain limitations outside the permitted result projections. Final-release UAT and deployment checks are pending.
