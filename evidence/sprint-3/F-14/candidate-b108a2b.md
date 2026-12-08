# F-14 integrated staging checkpoint

Base `b108a2b570e0ff901e11c4faaf7c9f66ec7cf101`, baseline head `2268953edf7fd7f498dd642eecf4280391941dd2`, Issue #98 and PR #99. This checkpoint measures the integrated staging baseline for peer review. The final main release and its separate T14/T23 evidence follow #159.

## NFR-06

Run `python evidence/sprint-3/F-14/run-benchmark-disposable.py` from the repository root after copying `evidence/sprint-3/F-14/benchmark-disposable-run.mjs` into the ignored `autopilot/` directory within the checkout. The runner builds the production server and applies the migrations to an empty disposable PostgreSQL 18.4 database. The HTTP requests target a fresh loopback listener.

At `2268953`, the 500 eligible respondents and 20 questions generated 10,000 stored answers. All five warmups and 20 serial measured calls returned the expected summary. Access returned 401, 403, 404 and 200 for signed-out, respondent, foreign-owner and owning-owner requests respectively. Rank 19 of the recorded samples was **50.8087 ms**, under 500 ms. Cleanup verified zero remaining fixture users, courses, surveys, responses and answers. The raw durations, identical-result validation, machine/runtime fields and cleanup counts are in `candidate-b108a2b-benchmark.json`. The older checkpoint stays in its own evidence file.

## NFR-07 and NFR-10 inventory

| Route or part | Candidate evidence and states covered | Remaining candidate or release evidence |
| --- | --- | --- |
| Sign-in | TEST-285 at 375 and 1280 CSS px covers labeled keyboard sign-in. TEST-08 covers denied credentials in mandatory CI. | Full final-release browser replay. |
| Owner list | TEST-286 at 375 covers held loading, empty response and service error. Owner journey covers populated list-to-create navigation. | Final populated and late-feature labeling checks. |
| New survey | TEST-285 at 375 and 1280 covers long text controls, create and retained readback. | Full final mode selection and long four-type form states. |
| Owner detail and lifecycle | TEST-285/286 at 375 and 1280 covers the current deadline/audience and reopen workflow. TEST-113 covers lifecycle history, stale error and reload. | Final candidate mode and composed lifecycle states. |
| Draft editor | TEST-285 at 375 covers prompt/type, saving with keyboard, cancel preserving saved value and viewport. | Full final error/validation states with late types. |
| Deadline and sections | TEST-285/286 at 375 and 1280 exercises schedule pending/failure/retry, readback, audience sections recovery and viewport. TEST-193 and TEST-212 cover real scheduled and restricted section workflow outcomes in CI. | Final long-label section fixture and final visual replay. |
| Respondent list | TEST-286 at 375 covers held loading, empty response and service error. TEST-32 covers the submitted state. | Final anonymous list and deadline states. |
| Answer and confirmation | TEST-287 at 375 covers the identified notice, required-rating error, keyboard rating/submit and saved response confirmation. | Final all-type input and anonymous confirmation cases. |
| Saved history | TEST-285 covers the actual identified result and saved-detail viewport at 375. TEST-285/286 covers held loading, retry and controlled empty list at 375. | Final anonymous participation history and pagination composition. |
| Summary, rate and CSV | TEST-285 covers real no-results and populated aggregate. TEST-285/286 covers held load, simulated service error, reload to zero results and visible identified download at 375. TEST-212 verifies roster rate and TEST-247 verifies keyboard download retry in CI. | Final anonymous suppression/export and section/TEXT analysis states. |
| F-11 anonymous, F-12 full CSV and F-13 analysis | The staging base contains the identified CSV slice and accepted F-13 contract. New anonymous and analysis product checks await their staging integration. | Execute all applicable final screen/state and 375 px checks under T14 and final acceptance. |

Viewport checks use Chromium at 375×812 and the specified 1280×812 desktop comparisons, wait for fonts and measure root width with 1 px tolerance. They also test the bounding boxes of key controls and messages. Browser interception exercises rendering and recovery. Synthetic role/ownership authorization is verified through the separate API checks.

From the repository root, `CI=1 npm run test:e2e -- e2e/hardening.spec.ts --reporter=line` ran against a fresh, migrated and synthetically seeded PostgreSQL 18.4 database on loopback. Product source is `2268953` and the executed browser spec is committed at `e2d1a06`. The initial test-authoring run passed 7 and failed 4 with zero skips. One-shot GET intercepts let the development remount's duplicate request reach the real backend. The corrected setup intercepts all matching reads until the intended state is observed, then restores the real endpoint or the explicit empty retry fixture. All 11 browser cases passed on the corrected run with zero failures/skips.

The browser record is in `candidate-b108a2b-browser.txt`. The four screenshots capture the 375 and 1280 px owner lifecycle, 375 px summary and the 375 px empty respondent history. Final-release evidence will record the final commit and actual late-feature states separately.
