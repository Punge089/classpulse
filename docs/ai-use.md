# AI-use declaration - ClassPulse

## Lab 5 and Sprint 2 — Student A, 11 November 2026

Student A (`Punge089`) switched to OpenAI Codex (GPT-6) and authorized it to work through A's account. Codex verified the account and Git identity, installed dependencies, generated the local Prisma client, ran the backend suite, created A's Lab 5 Issues and drafted the shared agent rules. A set the scope and retains responsibility. The local digest records what the agent actually did for A to read afterwards.

Under this authorization Codex may write contracts, tests, implementation and comments. On B's changes it may check the contract or check out the PR, run the tests and Issue checks, read the diff, post a verdict and merge an approved PR with green CI. These actions can take place without A reading each message or deciding each verdict in advance. The GitHub review, check and merge records identify which actions occurred. B reviews A's PRs from B's account. B documents their own AI use. Human-only cloud, credential, GitHub settings and submission work stays with the students.

On 12 November A explicitly authorized one exception for GitHub main-branch protection. Codex configured the `main-reviewed-ci` ruleset through A's signed-in browser; A personally completed GitHub's Confirm access authentication. Codex verified the active rules through the API and ran the contract-approved C-02 failing-test demonstration. B reviewed and approved that operational demonstration, then A's Codex captured the remaining failed required-check blocker and closed the demonstration PR unmerged. This settings and evidence work was AI-assisted. The remaining cloud, credential, environment and submission gates retain their earlier human-only boundary.

## Lab 5 browser setup and live checks - Student A, 13-14 November 2026

A subsequently gave specific browser-action authorizations for Artifact Registry setup, the runtime service account and its three intended permissions, and the GitHub `demo` environment. Codex enabled the required APIs, created the `classpulse` registry repository, prepared the PostgreSQL instance form, created the empty `classpulse` application database during the requested setup continuation, and created `classpulse-runner`. A entered the PostgreSQL administrator password and submitted instance creation personally. A also entered and submitted the application-user and Secret Manager values privately; Codex prepared their nonsecret names and settings. These cloud preparation actions were AI-assisted rather than all performed manually by A.

The intended runtime IAM grants could not be applied from A's Editor account. Codex reported the missing permission and supplied the narrow commands; B reported applying and reading back the grants as project owner in [the release handoff](https://github.com/Punge089/classpulse/pull/44#issuecomment-6857109052). Codex did not broaden A's access or create a key. B's own declaration governs which of B's subsequent setup actions were human- or agent-operated; this section does not invent that distinction.

With A's explicit approval, Codex created GitHub environment `demo`, restricted it to branch `main` with no tag rule, and entered the four nonsecret project/region/WIF identifiers. It verified those settings through GitHub API readbacks. A did not personally click every environment setting. Codex inspected provider conditions, resource-scoped deployer roles, runtime identities and key-list metadata without reading credential values. The initial manual Cloud Run bootstrap preceded the main release; it was recorded separately and was not presented as the main-triggered C-06 result.

A temporary local helper assembled the database connection URL from a password that A entered in the browser. It encoded the password locally and copied the URL after A clicked; it did not send the password to the helper server or store it in a file. Codex did not read that input or the clipboard. A pasted and submitted the value privately, after which the helper was closed and its server stopped. Later database-password rotation and secret version 2 were reported by B; A's agent inspected references and metadata only.

Codex reviewed release readiness and marked A-authored [PR #44](https://github.com/Punge089/classpulse/pull/44) ready after actual checks. It did not approve or merge that PR. B's account merged it, and the main workflow deployed the accepted merge. Codex verified [run 43475436003](https://github.com/Punge089/classpulse/actions/runs/43475436003), ran the public read-only smoke checks, and matched the accepted main tag to the serving image digest and revision. Repository actions and their review/merge authors remain visible in GitHub; they are not described as human decisions where the agent made them under standing authorization.

For the live application checks, A privately signed in to the seeded synthetic accounts. Codex then operated the owner/respondent UI, created and published a synthetic survey, chose and submitted synthetic answers, verified duplicate rejection and backend role denial, and checked the owner aggregates. It also added clearly labelled classroom demo surveys at A's request. These are generated demonstration data, not feedback from real students. Codex collected the screenshots and local observation records. B reviewed the baseline/restart figures in PR #57; the remaining C-04 validation/access figures and final report review are separate outstanding work. After A requested browser-only background work, Codex stopped native mouse/keyboard and foreground-tab control.

These exceptions do not grant general authority for future cloud mutations, credentials, IAM, GitHub settings or submission actions. At that earlier checkpoint the C-05 restart had not run and was assigned to a human under the existing contract; the later agent-executed exception is recorded below. A remains responsible for understanding and checking the evidence, and both students must review the final report before a human submits it to LEB2.

## C-05 same-image restart exception - Student A, 14 November 2026

After Codex had prepared the guarded restart script and explained the human-only boundary, A directly asked it to control the browser and perform that step. Codex treated this as a specific session override for that restart and executed the existing script through A's signed-in Google Cloud Shell as `punge089@gmail.com`. This was an agent-executed cloud mutation, not a command personally run by A or B. It does not authorize unrelated cloud, IAM, credential or GitHub-setting changes. The original script and contract predated the operation; no new teammate C3 approval of this actor exception is claimed.

The script checked the expected live revision and image digest before changing only `LAB5_RESTART`. Cloud Run created `classpulse-00003-5jd` from `classpulse-00002-54d`, kept digest `sha256:8b5d63ae5e29b373601908b0f0be9817461de8db466d8bf27f0a3b15288a6c09`, and directed 100% of traffic to the new revision. The accepted source remained main `a63719dd823dd77c86fbf187b4bc6663b4e07d8b`; this was not the separately reviewed redeployment. Codex recorded the actual actor and result in [Issue #32](https://github.com/Punge089/classpulse/issues/32#issuecomment-6873806997). A browser disconnect and later Cloud Shell session transfer required recovery; the mutation was not rerun after the result became uncertain.

A privately signed in again to the synthetic owner and respondent accounts. Codex then used browser DOM controls to reread survey 2, its owner summary, and response 1. The original Published survey, three questions, ratings 4/5, Cloud deployment choice, response count 1 and averages 4.00/5.00 remained present. Codex saved screenshots and ran four passing public read-only smoke checks. It did not read passwords, session cookies, tokens, keys or secret values, or submit another response. B reviewed and approved the restart record and its six before/after figures in [PR #57](https://github.com/Punge089/classpulse/pull/57) at `ba5f11f` before merging it at `f6caa69`. That restart review is complete. The later separately reviewed main redeployment and human-operated compatible rollback/forward observations are recorded below. Final C-05 acceptance is established by the actual peer evidence review, not by these observations alone.

The related disclosure [PR #56](https://github.com/Punge089/classpulse/pull/56) was merged at `ff85b14` on 14 November at 08:07:29 UTC; B's formal approval of `5db25b7` was recorded afterwards at 08:10:13 UTC. B reports the initial review submission failed validation. The later approval does not establish approval before that merge. B subsequently supplied the required fresh approval of release PR #58 at updated head 43df7a7 before its merge to 1fe3e3b, with green required CI. This satisfies the later release gate without rewriting PR #56's earlier chronology.

## Reviewed main redeployment and readbacks - Student A, 14 November 2026

B's account approved release [PR #58](https://github.com/Punge089/classpulse/pull/58) at `43df7a7f34a0da3d8808138bf401c54e5c418550` at 10:32:55 UTC, before merging to `1fe3e3b82dfb0537be30223c9b598b3479b4affe` at 10:33:19 UTC. GitHub Actions then performed the normal deployment in successful [run 43585838076](https://github.com/Punge089/classpulse/actions/runs/43585838076). A's Codex did not approve or merge its own release, dispatch rollback/forward, or run another direct cloud mutation in this phase.

Codex used browser DOM controls to read the new serving revision `classpulse-00004-lzd`, actual image digest `sha256:60f61ccccbc559e6c060383ad9acafc6918e1202ec1e7e5e43aa107c35707795`, 100% traffic and unchanged Cloud SQL attachment, and independently matched the full-SHA image tag in Artifact Registry. It reloaded direct response 1 in the existing respondent session. A privately signed in as owner, then Codex reread survey 2 and its summary. The original title/status/questions, response timestamp/answers, count 1 and averages 4.00/5.00 remained present. A further public read-only smoke run passed 4/4. No new survey/answer was submitted, and no password, cookie, token or secret value was read.

Codex collected the new screenshots and drafted the scoped redeployment evidence/status update under Issue #62. B approved PR #63 at `88759e7` before merging at `b53623f`; that redeployment evidence review is complete.

## Human-operated compatible rollback and roll-forward - Student A, 14 November 2026

Codex compared the two accepted main versions and confirmed identical application/schema/migration/seed, Docker and deployment-workflow source, then prepared the selected-image GitHub Actions forms. Human A clicked the final Run workflow button for rollback to `a63719d` and, only after successful readbacks, for roll-forward to `1fe3e3b`. Codex did not dispatch either workflow or run a direct mutating cloud command in this phase. Successful runs [43588464331](https://github.com/Punge089/classpulse/actions/runs/43588464331) and [43589308055](https://github.com/Punge089/classpulse/actions/runs/43589308055) report actor Punge089. Both use workflow source main `1fe3e3b`; the first selects the older accepted image. Existing-image mode intentionally skips source CI/image build and migration; it is not a new full-unit-suite result, and no test was weakened.

Codex read back actual serving revisions `classpulse-00005-qxg` and `classpulse-00006-6w6`, their expected old/new digests, 100% traffic and the same Cloud SQL attachment. It refreshed the signed-in owner survey and summary after each operation: original Published three-question survey, count 1, averages 4.00/5.00 and Cloud deployment 1 with other choices 0. Direct respondent response 1 was not separately reopened during these two manual phases; it had been reread after the normal redeployment. Public read-only smoke passed 4/4 after each operation. No secret value or credential was inspected and no new answer was submitted.

The final cycle evidence is scoped to Issue #65, with six original figures and actor/skip disclosures in C-05. Its peer acceptance is determined by B's actual exact-head review and integration linked from Issue #32. Codex also drafts the local Lab 5 PDF from the official brief and recorded evidence; both students must review its content/layout before a human uploads it. No report review, human approval or submission receipt is invented.

## Deliverable 1 (historical declaration)

**Declaration of 8 Nov 2026 for the release `v1.0.0-sprint1`. Each student wrote and answers for their own part: Student A in this file's history before 8 Nov, Student B in pull request #23.**

## Tools

| Student | AI tools | Notes |
|---|---|---|
| Student A (`Punge089`) | Claude Code (Claude Opus 5.5 for planning, Claude Sonnet 5.5 afterwards) | Used in the Claude desktop app on A's computer |
| Student B (`book6349`) | OpenAI Codex (model label: GPT-6) | Codex desktop app in the ClassPulse workspace; used for planning, coding, test execution, and review drafts. Student B checked outputs and remains responsible for changes and claims. |

## Tasks assisted by AI

| Area | What the AI did | What the student did |
|---|---|---|
| Planning (`docs/plan.md`, `docs/design.md`) | Read the course specifications, proposed the product, the Issue split, the registry of requirements, data model and API; drafted the plan | A delegated the choice of context to the AI ("choose what best"), picked the work split, asked for the changes in the plan, and approved the plan |
| Documents (SRS, features, traceability, sprint plan, SDS, contracts) | Drafted the text from the plan registry; generated tables from plan data | The author of each Issue read it, edited it, and the other student reviewed it in a PR. Student B confirms: AI drafted the SDS and B-owned contracts; B read and edited each document before use, then submitted it for partner review. |
| Code and tests | Wrote tests and implementation from the committed contract, ran them, saved the red and green output | The author read the test assertions and the output before opening the PR |
| Issue and PR comments | Drafted comments from the templates in `docs/comment-playbook.md`, filled only with real data (commits, test counts, checks that were run) | The student whose account posted it read and checked every claim, edited it, and posted it from their own account. Student B confirms for comments posted from B's account: drafts were checked against the templates, repository state, and actual evidence before posting; Student B showed draft comments and review verdicts to Student A before posting, while Student B made and owned each final decision. |
| Reviews | Ran the review checks on the checked-out PR and drafted the review | The reviewing student read the diff and tests, and decided approve or request changes. Student B confirms for reviews posted from B's account: read the diff, ran the required checks, and verified claims before deciding the verdict; Student B showed some draft verdicts to Student A before submission; Student B retained responsibility for the final decision. |
| Report (PDF) | `tools/build_report.py` assembles the documents into the PDF | Students filled names, IDs, evidence and screenshots |

## Responsibility

All AI output was inspected before it was accepted; tests were run by the student who owns the Issue and the counts were checked. Each student can explain the requirements, tests and design decisions they own. At the time of Punge089's review of `c22da58`, Student B (`book6349`) had authored 41 commits; none had a `Co-Authored-By` trailer, although Codex helped write them. Student B's commits from now on include the required trailer. Student A's commits carry a `Co-Authored-By` trailer (Claude Opus 5.5 or Claude Sonnet 5.5) with seven exceptions: the baseline commit `2fa7ae0`, which was AI-assisted, and the six merge commits that GitHub created for pull requests #15, #16, #17, #21, #22 and #23 when Student A's account merged them.

## Known limits of this declaration

Student A: Claude Code drafted most of the text and code and ran the tests; A directed the work, approved every review verdict and every merge before it was posted (pull request #17 was merged by its own author, see `docs/contributions.md`), and relied on the tests, the other student's reviews and the mutation checks to find mistakes.

Student B: AI-generated drafts and code can contain mistakes, so B checked owned code, test assertions, and evidence. Local machine/setup facts are only declared complete after both students verify them; Student B's checks on their laptop (database connections, and pushing then deleting a test branch) are recorded in the comments of Issue #1, which is now closed.

## Lab 6 preparation - Student A, 19 November 2026

Punge089 asked Codex to prepare the shared Lab 6 execution kit and to run ongoing A-side preparation/review through an app heartbeat every 20 minutes until the Lab 6 deadline. Earlier local planning used Codex with model label GPT-6; the repository preparation for Issue #68 uses Codex GPT-6.1 Sol. Codex reviewed the supplied handout, teammate's eight-case draft and Sprint 1 contracts, prepared proposed cases/assignments/records locally, and drafted the five A-owned coordination/evidence documents in this Issue. The original supplied draft and private course materials remain outside Git.

A granted standing authority for A-owned repository comments/branches/PRs and reasoned review of B's actual work, subject to identity verification, exact-head review/CI and no self-approval/self-merge. User direction to resume the automation is actual; individual actions are AI-operated unless separately identified as human-operated. Issue #68 records the Files scope and reviewer request. No B approval, B automation activation, partner agreement, student execution, independent UAT, defect, retest, acceptance or Lab 6 submission is inferred from the plan or the automation. B's supplied draft is an input, not consent to all proposed assignments.

This change is documentation-only. Checks of document links/scope/placeholders support its preparation and do not replace application regression tests or independent user testing. Current serving metadata, authorized synthetic access, external testers, final exact-file review and human LEB2 upload remain real dependencies. Human-only cloud/credential/ruleset/submission boundaries in AGENTS.md continue to apply. The resulting PR must receive B's actual review before merge; no approval or merge is claimed here.

On the 19 November 23:07 Bangkok scheduled check, Codex read book6349's actual acknowledgement/comment7014497599 and B-owned Issue #70. B reports reviewing f052854 statically and finding stale B-status fields, without runtime testing or formal approval. Codex updates those A-owned coordination statements from that real feedback. B also reports no active B automation because its available scheduler does not support a 20-minute interval; A has not inspected or changed B's scheduler. Availability and proposed test sessions remain unconfirmed.

B later reported in PR #69 comment7016235809 (19 Nov 17:07:08 UTC / 20 Nov 00:07:08 Bangkok) that their Codex heartbeat is ACTIVE at 20-minute intervals through 22 November 23:59 Bangkok. That later report supersedes the earlier scheduler limitation for the current status; the preceding paragraph records what B reported at the earlier checkpoint. A has not inspected B's scheduler. B's personal availability and partner/session agreements remain unconfirmed.

## Lab 6 report-source scaffolding - Student A,20November2026

Under Issue #72, A's Codex GPT-6.1 Sol prepares report.md and contributions.md and adds a clearly marked preparation-only evidence ledger, using reviewed stagingb14cf38 as input. It records actual cross-review/merge and validation history while leaving partner identities, live version, independent execution, findings, correction/retest, decisions, final PDF review and submission pending. The report is explicitly a draft, not completed assessed work.

The original B commit7fbac15 omitted its model trailer and B's history note leaves that original model unverified. Merge3d652d8 by book6349 also lacks a model trailer in metadata; A requested clarification of actual operator/model in comment7016788339. No answer is assumed and no history is rewritten. A's approval/merge of B PR71 at648aaf5/b14cf38 was AI-operated by Codex GPT-6.1 Sol with exact-head checks and current CI, and the merge includes its model trailer. Report-source PR review/merge must be performed by B on the actual proposed head.

## Lab 6 supplied professor clarification — Student A, 20 November 2026

Student A supplied the full instructor announcement and asked Codex GPT-6.1 Sol to apply it. Under Issue #74, Codex prepares A-owned coverage-audit/exercise protocols and updates coordination, records, version/evidence/contribution/report sources plus local kits/automation context. The later standardized no-defect procedure supersedes the earlier generic wait-for-individual-TA-exercise guidance; historical declarations above remain a record of the guidance at that time. B has been asked to update its own handoff scope and review the A PR. The public post’s publication date/authorship has not been independently verified; the source is the text supplied by A. No actual UAT, no-defect finding, intentional code regression, exercise discovery, corrected deployment or independent acceptance is claimed. All repository history/test/CI/identity/human-cloud gates continue to apply.

## Lab 6 review correction and received progress 24 November 2026

Student A's Codex GPT-6 reads B's actual Request changes review on PR75/ec74e5a, corrects the A-owned plan/report dates and current progress, preserves elapsed20–22November targets as history, and distinguishes A's reported extension from an officially unverified revised deadline. Exact future sessions and deadline are not invented. The earlier preparation-only declarations above are dated history rather than a denial of later received evidence. A's authored correction requires B's current-head review; A cannot approve or merge it.

A's Codex reviewed the C/D-supplied progress ZIP,95 accumulated records and seven screenshots. Those actual ClassPulse tool operations remain attributed to Codex under Thira's instructions, not to A, B or presumed personal execution by both C/D students. A records the API fixture-setup deviations and later disposition honestly; final inventory, Ashira's actual contribution and independent acceptance remain pending. Private incoming raw evidence is retained locally for final reviewed embedding; no password or cookie value is copied into this declaration.

Separately A's Codex reviewed and independently ran the Workflow Product Team's bounded credential-free WF-BUG-001 reproducer:2tests,1passed,1failed,0skipped on24November19:09:37Bangkok. Expected failure is the actual oversized-body500versus413 assertion; original discovery/test design remains with Workflow. A inspected its visible marker/tag but did not verify Workflow's full cloud mapping, fix code, claim GREEN or sign acceptance. A's main Workflow UAT and B's app tests remain NOT RUN. No live fixture, cloud mutation, intentionally regressed ClassPulse version or recurring automation was created by this date-correction work.

A's Codex GPT-6 checked out B PR76 exactfa3f1810fda69c5ab63a7f390998e05c19fb2767, read the three-file diff and compared the twelve executable cases/helper and pinned contracts. Offline review checks passed32/32 after correcting two local checker assumptions about line endings/apostrophes (initial29pass/2fail retained). A verified current-head CI45396597109, approved as the non-author and merged with a merge commit atb98369cc94526bba8745faa0e8720ab512ca9949, including the assisting-model trailer. No application runtime test or B approval of A's new head is inferred from that merge.

## Lab 6 actual follow-up and evidence consolidation — Student A, 24 November 2026

Earlier dated pending statements above are historical checkpoints, superseded by later records in Issue #79 and docs/labs/lab-06/checkpoint-20261124.md. A's Codex GPT-6 reviewed C/D's A2 dispositions, CD-08 and attributed cloud mapping, inspected Workflow PR #63 and remote CI45407729755, and actually operated original Workflow UAT-01/04/05 at21:03:40–21:09:45 Bangkok. There are15 observations,26 evidence files and two retained requests. Expected behavior was observed, but literal private-window creation was not verified and C/D setup disposition remains pending. No exact browser engine/version was available. A closed-tab evidence helper needed rebinding before04 credential entry; no duplicate submission or application defect resulted. B participation, human manual clicks, final acceptance and corrected-live Workflow retest are not inferred.

B approved/merged A75/05134a3 at3425a5e; A closed planning Issue74 only. A reviewed B78 exact49289a5 with16 offline documentation/SQL checks and current CI45408546110, then mergedcdcf460 after B marked the unchanged head Ready. The merge includes A's Codex GPT-6 trailer. B's own Ready comment declares Codex GPT-6.1 Sol; A does not alter B's declaration. No fixture was created or executable mutator approved.

Under Issue79, Codex GPT-6 consolidates selected sanitized received reports, original A snapshots/screenshots/metadata, public review summaries and checksums, then updates A-owned status/report sources and PartD readiness. Source and operator provenance remain distinct. The original95-record log remains locally preserved, not counted as95 test cases. This work runs no new live tests, provisions no fixtures, selects/inserts no defect, resumes no automation, supplies no peer approval, deploys no app and uploads no submission. B must review A's actual evidence PR/current CI. Human target, credential, cloud-mutation and LEB2 gates remain. Further A live tests await actual start notification/setup; B owns its own testing and separately scoped provisioner.

Later in this work block A received C/D A3, verified its five listed payload hashes and preserved all six incoming files. The accepted setup variation yields three scoped PASS adjudications without overwriting original pending-at-run-time evidence or claiming whole-product acceptance. A checked Workflow PR63 is now Ready/unmerged on unchanged84a62c7. A also reviewed B contract81/11e0a21 (16 offline contract/source checks and successfulCI45416589669) and posted C3, allowing B RED-before-implementation work; no live apply or executable approval. No new live UAT, credential/cloud operation or automation occurred.

A subsequently received B v2, verified9 original payloads/8 listed hashes, inspected both screenshots and retained48 original UI observations plus the later B-reported human06 evidence. A assessment preserves B Codex GPT-6.1 Sol attribution, the human probe/report distinction,21:57:46 execution versus21:34:21 creation time, missing fresh marker/expanded identity, same-tab setup and comma-format limits. A inspected release64 actual osizk approval/current-head CI; prepared deployment clearance is not externally sent or a deployed retest. No new live Workflow run, provisioner implementation, fixture, credential value or cloud mutation is included in this evidence change. Earlier C3/NOT RUN statements in received files remain dated history, not current assertions.

On24November2026 A's Codex GPT-6 independently retested deployed Workflow WF-FIX-001 at23:03:13–15Bangkok:2originalboundarytests+5supplementalchecks passed. The unchanged original failure is preserved; C/D cloudmapping is attributed, while A checked servedsource/browser and remote deployment. No businessrecord/credential was used in that run. A also used the existing ClassPulse DB credential only after explicit user authorization to authenticate SQLStudio and execute a bounded READONLY/ROLLBACK baseline; no credentialvalues saved or livewrites occurred. A merged B contract81 at6dc55d8 afterexactheadreview/currentCI, reviewed B executable83/294efc4 (138localserverpasses/build/typecheck) and reproduced an additional realconcurrentwriter failure, posting Requestchanges6042986626 beforeliveuse. That toolingreview is not a ClassPulseSprint1UATdefect/PartD substitute. B/C/D actual work remains attributed separately; no other student's participation is invented.

On25November2026, A's Codex GPT-6 observed the human complete the reviewed additive fixture CLI and personally enter the exact target/new hidden credentials; A did not submit that live apply or enter new credentials. A ran explicit READ ONLY pre/postchecks and privately verified actual stored credentials without outputting passwords/hashes, then prepared a sanitized ZIP/private clipboard handoff. The student reports sending it; C/D receipt and independent results are not inferred. Actual new IDs are extra16/inactive17/enrollment4; student3id4 remains CPE231-only. A reconfirmed CP-V01 source/digest/revision/100%traffic at00:36:54Bangkok, cleared private process input and stopped the temporary proxy. Main/appcode was not deployed or changed. Credential values, encrypted vault, clipboard message and private inputs are excluded from repository evidence. Cloud Shell bootstrap warnings/runtime limits are preserved separately.
A independently reran the B provisioner RED and GREEN (10DBpasses/1intendedREDfailure;139serverGREENpasses/build/typecheck; separate actual-writer rejection), approved/merged PR83, and later reviewed16 offline checks/currentCI for B84 before mergingc99748c. B reviewed/merged A82 atb73a269; A does not self-merge its own work. B's84 preserves historical model-label uncertainty and declares its current GPT-6.1Sol; A does not reinterpret past runtime identity. Workflow Issue62 closure was independently checked as remote metadata, not a new UAT run. The current follow-up only consolidates evidence/status; C/D tests, remaining additional cases, ClassPulsePartD and final submission remain incomplete.

## Lab 7 Issue #89 metrics and readiness - Student B, 25 November 2026

Student B/book6349 used Codex GPT-6 and the connected GitHub repository API to read the current Issue/PR state, query paginated Sprint 1 parent Issue and staging PR metadata, inspect the Lab 7 RED evidence and read the current Lab 6 readiness checkpoint as a source. Codex drafted B's Issue #89 metrics, readiness, evidence snapshot and interim retrospective on B's separate branch. The metrics distinguish actual historical counts, the intentional preimplementation RED, pending independent UAT disposition and pending candidate CI. No application tests, fresh-clone setup, database, cloud, deployment, or user acceptance checks were run in this work. The local ClassPulse path's Git status command failed; B did not switch or use its reported feature/38-deploy-workflow branch. Lab 7 and Deliverable 2 records remain separate.


On 25 November 2026, after A's two inline review comments on B's PR #100, B used Codex GPT-6 and GitHub API reads to compare the timestamped Issue #89 snapshot with PR #92 commits and GitHub Check Runs, then updated the metrics, readiness, snapshot and retrospective records. B did not rerun ClassPulse application tests; the current results cited are the actual GitHub Actions run metadata and retained output from A's branch. The existing isolated-worktree `git diff --check` result is documented with its commit/path provenance.


## Sprint 2 F-06 contract preparation - Student A, 25 November 2026

Under Issue #90, A's Codex GPT-6 prepared the draft-question editing feature SDS/UI/API/data/no-migration contract, AC-120..128 and TEST-120..131 before tests/code. The design uses atomic full replacement on an owner-owned draft, optimistic updatedAt and row-lock serialization against publish, preserving historical answers. Shared owner files wait for Lab 7 #87 and route registration follows B #88 integration. B C3 is pending; there are no new tests, implementation, runtime counts, approval, merge, cloud changes or release claimed.

A's Codex GPT-6.1 Sol imported latest reviewed staging documentation into the isolated F06 contract branch, preserving all incoming Lab6/B metrics and both AI disclosures. No F06 test/application code was written; actual87 integration remains required before those Files can be edited.

A's Codex GPT-6.1 Sol updated the F06 execution checkpoint after reading B's real C3 comment7159681538 and current Lab7 lifecycle source45f48cd. The already-reviewed F06 semantics remain unchanged; the serialized87-before-tests and F09-before-route-registration gates remain. Issue Files now names errors.ts solely for the pre-existing DRAFT_HAS_RESPONSES response discriminant, before any edit to that code. This is contract/inventory preparation only; no F06 test, product code, local database or runtime proof is claimed. A's separate B100 review/merge is documented in its review/merge records, not attributed to B execution.
## Lab 7 contract preparation - Student A, 25 November 2026

Under Issue #87, A's Codex GPT-6 drafted controlled owner reopening with reason, optimistic lifecycle version and atomic durable audit; revised the relevant SRS/shared registry/feature/System SDS/F-03/traceability contract sections before new tests or application/schema changes. The source announcement removes individual TA approval, not B team review/C3. B has not yet agreed, reviewed, approved or merged this proposal. The Lab 6 accepted baseline and actual future RED/GREEN/release/deployed checks remain pending. No runtime test result or cloud operation is claimed.


## Lab 7 first test source after peer C3 - Student A,25November2026

After B/book6349 posted C3 comment7159676041 at10:25:30UTC on25November2026, A's Codex GPT-6.1 Sol added the first TEST100 and TEST101 upper-bound API assertions against the existing old schema/app. The test source imports only existing modules and asserts reopen HTTP200 before reading future DTO fields; it checks preserved questions/timestamps and one durable event after success. At this source commit, meaningful RED has not yet run or been claimed. Existing CI provides a fresh isolated PostgreSQL16 service for execution, without reusing Lab6/local5432 or changing workflow/guards. Local database/credentials remain unset and no implementation/schema change is included.

A then actually ran existing isolated CI45597034491 on test head3f8918c/test merge d34d220. Server results139passed/2failed/0skipped of141: both new reopen cases fail200-vs404 at the intended first HTTP assertion. Five later pipeline/cache steps were skipped due to server failure; no tests were disabled. A retained sanitized complete server-step output, metadata/counts/checkout mapping and evidence before any implementation. This is RED only, not GREEN, feature completion or deployment.


## Lab7 test-first API expansion - Student A,25November2026

With actual primary RED already retained atd137db0 and B C3 recorded, A's Codex GPT-6.1 Sol expanded the API test source before implementation: validation/UTF16 boundaries, state/access/foreign-query precedence, concurrent/stale reopens, history pagination/privacy, repeated lifecycle, preserved responses/summary/uniqueness and legacy null timestamps. Existing production/schema files remain unchanged. Expanded source passes static TypeScript checking; runtime results are pending until isolated CI runs. Transaction-failure, migration and UI/browser evidence remain additional pending work, not inferred from these test designs.

A captured follow-up RED45597483396/45597550300(139/2/0 each) and expandedRED45600224063 at testa9cdbce(144passed/32failed/0skipped,total176). An initial local log-parser formatting assertion failed, then caret-escaped ANSI stripping was corrected and capture succeeded; it was not a product failure or RED. All raw failure/skip outcomes remain visible in the follow-up register.


## Lab7 core backend implementation candidate - Student A,25November2026

After retained primary and expanded API RED/test commits, A's Codex GPT-6.1 Sol implemented the approved core lifecycle extension: additive statusVersion/event migration, owner-scoped row lock, conditional atomic status/event write, reason/version/query validation, private paginated history and existing isolated fixture audit cleanup. Issue Files were clarified before editing errors.ts for its closed STALE_SURVEY code union; this adds no new behavior beyond the reviewed contract. Prisma client generation, server build and API-source typecheck passed locally without connecting to a database. Runtime GREEN is not yet claimed; rollback injection/migration data preservation and UI/browser/release/deployed checks remain pending. No Lab6 data, shared local database, main or cloud was changed.

Actual core CI45601152925 on3203c3a completedSUCCESS: server176passed/0failed/0skipped (37new API cases plus139existing), client1/0/0, both builds and Docker passed. API test source matches expandedREDa9cdbce unchanged. A retained output/run metadata; this is partial backend GREEN, not completion of fault-injection/migration-preservation/UI/E2E/deployed or peer-review gates.


## Lab7 unit and transactional fault coverage - Student A,25November2026

After the primary/expanded API RED and coreGREEN sequence, A's Codex GPT-6.1 Sol added the planned TEST102 pure reason/version/query boundaries, TEST103 explicit reopen state cases (retaining all original TEST15 cases), and TEST106 real PostgreSQL BEFORE INSERT fault injection for publish/close/reopen. The temporary synthetic trigger is guarded by classpulse_test and removed in finally; full survey/version/timestamps/questions/responses/audit snapshots must be equal after sanitized500. This is additional regression/fault coverage, not a claim that these later unit tests preceded the core implementation. New source TypeScript checking passed; actual runtime outcome is pending isolated CI. No product behavior/old assertion was modified and no local/shared database was touched.


## Lab7 UI test source before UI implementation - Student A,25November2026

A's Codex GPT-6.1 Sol added7TEST112 client scenarios before changing owner detail UI: explicit reason/version confirmation, validation/cancel no-op, stale/no-auto-retry, network-input preservation, escaped/paginated history, visible history error and original draft controls. Initial source typecheck rejected a Playwright-style exact option unsupported by React Testing Library; it was removed (RTL string accessible-name matching remains exact), then TSX check passed. That compile failure is not RED. Existing RatingDots test is retained. Transport is mocked for UI-state verification only; backend authorization/DB persistence are separately tested. Runtime old-UI RED is pending at this source commit; no local/shared DB or safety guard changed.

ActualCI45603858213 on c4e67ca passed214server tests including real audit-insert rollback faults and unit boundaries. Local old-UI run onff5e299 yielded2passed/6failed/0skipped,total8, for missing reopen/history controls before UI code. Both actual results are retained separately with source/hash; no mocking is presented as DB permission/persistence evidence.


## Lab7 owner UI implementation after retained UI RED - Student A,25November2026

After UI test-sourceff5e299 and retained actual UI RED7e84f6f, A's Codex GPT-6.1 Sol implemented owner reason confirmation/cancel, current-version submission, retained input on failures, explicit stale reload/no auto retry and escaped paginated lifecycle history with loading/empty/error/retry states. Existing publish/close controls and identified context remain. The same local client tests now pass8/8 (0failed/0skipped) and client build passes; React Router future-version warnings remain in logs. API transport is mocked in those UI tests, so actual browser/server persistence is still pending. No test assertion was changed to get GREEN. Runtime evidence will pin this implementation commit before final review; full E2E/migration-old-data/deployed gates remain open.

Actual CI45604842565 at UI source7c4818c completedSUCCESS with server214/0/0,client8/0/0,both builds and Docker. A retained source-specific server/client output and step metadata/hashes; client test source is unchanged from UIREDff5e299. Contract execution status now reflects actual core/fault/UI results while preserving old STS/history and pending migration-preservation/E2E/final-peer/release/deployed evidence.

## Lab7 historical-data migration regression - Student A,25November2026

A's Codex GPT-6.1 Sol added the already-designed TEST111 old-data preservation check after the core/UI GREEN sequence. In a guarded classpulse_test target it creates only a UUID-named disposable schema, applies the exact checked-in Sprint1 DDL, seeds synthetic rows across all9 old tables (including draft/published/closed/legacy-null closure, sessions, both question types/options and submitted answers), then applies the exact additive lifecycle DDL. It compares every old row value/ID/timestamp, version0 on all4 surveys and zero fabricated audit events, then removes only that test-owned schema. This tests SQL/data preservation, not deployment or Prisma migration-engine bookkeeping. Existing CI separately exercises fresh migration-engine deployment. Local strict API-source typecheck passed without a database; an initial standalone command omitted --strict and reported existing discriminant-narrowing errors, then the corrected command passed. Neither command is runtime RED. No product implementation or old assertion changed, and runtime outcome is pending isolated CI.

A's Codex GPT-6.1 Sol merged the latest staging documentation at6f5f37e into the isolated Issue87 branch to resolve the append-only ai-use conflict and enable current-base CI. Both original disclosures and all incoming Lab6 files are preserved; no Lab6 code, evidence content, database, deployment or acceptance was altered.

A's Codex GPT-6.1 Sol clarified Issue87's Files inventory and contract execution history before editing the existing CI workflow: run the approved TEST113 and preserved E2E suite against its disposable PostgreSQL service, without using any local Lab6 server/database or deployment credential. Browser source and workflow execution remain pending at this inventory-only checkpoint; no new product requirement or acceptance rule was introduced.

Actual migration CI45609911425 on49e1c5a passed215server/8client tests, builds and Docker; A retained the complete sanitized outputs, hashes and exact commit/step metadata. The first evidence-capture assertion expected an individual test name, but default Vitest reports the passing file/count instead; capture now correctly verifies41/41 cases in that file and215/215 overall, without inventing individual log lines.

A's Codex GPT-6.1 Sol added two already-designed TEST113 real-server Playwright journeys and execution steps to the existing isolated CI job after contract inventory commitd9ad8cf: preserved historical answer/summary, duplicate rejection, foreign-owner404, escaped persisted history, another eligible student's browser submission, and two-tab stale intent requiring explicit reload. All8 original browser tests remain unchanged. Local strict source checking and discovery10/10 passed without starting servers or using any database; runtime pending. The pinned upload-artifact commit was resolved from the official actions/upload-artifact v4 ref via GitHub API. CI browser credentials are existing disposable synthetic CI values, and no local/shared database, cloud, deployment or secret input was used.

Actual CI45610750485 at24eed7a passed215server/8client/10real-browser tests,0failed/0skipped, builds and Docker. A downloaded the artifact and visually inspected all3 screenshots; complete sanitized suite outputs, source-vs-test-merge metadata and SHA256s are retained. The first8 browser assertions/files are unchanged. Browser times are runner UTC, not Bangkok. This is CI execution, not deployed or independent human acceptance.

A's Codex GPT-6.1 Sol found remaining explicit TEST112/114 coverage gaps during source review and added4 API cases (bodyless publish/close races, stored integer ceilings) and2 UI cases (server400 field-error retention, loading versus empty history). No product code or existing assertion changed. Strict API-source checking and local client10/0/0 passed; new API runtime awaits isolated CI. An initial multi-file patch had an unmatched context and applied no changes; it was corrected before source checking/commit, not classified as product RED. No final completion or own-PR approval is claimed.

Actual complete candidate CI45611503013 on d96059b passed219server/10client/10browser tests,0failed/0skipped, both builds and Docker; strict API/UI/E2E source checking also passed locally. A retained full sanitized suite outputs, metadata and test source hashes. The upload-artifact v4 Node20 deprecation/forced-Node24 warning is recorded; artifact retention succeeded. This evidence-only follow-up changes no product or test source and still needs its own required current CI and B exact-head review. A did not approve or merge its own PR; main/deployed/accepted-baseline and separate PDF obligations remain pending.

A's Codex GPT-6.1 Sol reviewed B metrics PR100 at exact e8832b6: checked all5 scoped files, real two-parent staging ancestry, append-only disclosures/Lab6 preservation,26/26 dated source rows, links and interpretation limits62/69words, plus successful currentCI45612865983. No local application suite was run for this docs-only review. A approved review6057525038 and merged via merge commit a49cbe7, with Issue89 retained open for final candidate/UAT/deployed refresh. A then imported that reviewed staging documentation into isolated87, preserving all B metrics and both disclosures; no product/test source or Lab6 evidence was changed. The resulting87 head requires new currentCI and B review.
## Lab 7 Issue #89 current metrics refresh - Student B, 25 November 2026

Student B/book6349 used Codex GPT-6 and the connected GitHub account to read Issue #89, PR #92's exact head and GitHub Actions run 45613368930, then updated the B-owned metrics, readiness and source snapshot. This refresh corrects the interpretation word counts and identifies B as the required reviewer of A-authored PR #92. CI test/build results are attributed to the remote workflow; B did not run application tests, UAT, migration checks, deployment or release operations. The update is documentation-only and keeps Lab 7 separate from Deliverable 2.


A's Codex GPT-6.1 Sol reviewed B metrics refresh PR105 at exact9d1f7fa in detached review105:43 source/scope/ancestry/append-only/link/word checks passed,26 dated source rows reconciled and current CI45625337360 passed baseline139server/1client plus builds/Docker. An initial audit42/1 was an ANSI-marker parser failure, retained and corrected; no product failure or local application-test execution is claimed. A approved review6058805779 and merged B's interim documents using merge commiteeae875; Issue89 remains open/NOT READY. A imported current stagingeeae875 into maintenance87 to refresh its integration basis, preserving incoming Lab6 and B-owned documents byte-for-byte and both complete AI declarations. No product, test, workflow, UAT or cloud change was authored; this integration still requires new exact-head CI and B PR92 review.
## Lab 7 Issue #89 current-candidate and migration evidence refresh - Student B, 25 November 2026

Student B/book6349 used the connected GitHub account to verify Issue #89, PR #92 head `d1b41c3d4fc86361110d5f65357cdef1d89f8aeb`, current staging base `eeae87524a340b3463866f199cec7e1bb59b1ef9`, and successful Actions run 45627723318. B read the retained TEST-111 evidence from disposable CI run 45609911425 and distinguished its synthetic old-data preservation result from accepted-baseline and deployed migration verification. B updated only the Issue #89 metrics, readiness and evidence snapshot files plus this append-only disclosure. No local application tests, UAT, live migration, release, or deployment were performed. Lab 7 remains separate from Deliverable 2.

## Lab 7 review and staging integration - Student A, 25 November 2026

A used Codex GPT-6.1 Terra to review B PR108 at 9b95d8a, comparing the four-file diff, retained TEST-111 migration evidence and actual CI. A approved review 6059493440 and merged it as 1b719280; the dated metrics remain interim and NOT READY. A then merged later staging documentation into PR92 at 60a63c8, preserving both sides' AI disclosures and incoming Lab6/B evidence. No application, test, database, cloud or deployment changes were made in that integration. New-head CI and B review remain required.
## Lab 7 Issue #89 interpretation word-count correction - Student B, 25 November 2026

Student B/book6349 used the connected GitHub account to verify A's review of merged PR #108 and recounted the current metrics interpretation as 68 whitespace-separated words. B corrected its displayed count from 77 to 68 in the Issue #89 metrics file and added this disclosure. This documentation-only correction does not change any measurement, CI result, readiness gate, or D2 content. No application tests, UAT, migration, release, or deployment were run.

A used Codex GPT-6.1 Terra to review B PR112 at 00e1764, independently checking its 68-word correction and scoped diff; A approved review6060170680 and merged as9bf820a after CI45639295078. A merged current staging into the Lab7 branch while preserving both disclosure histories and incoming B/Lab6 records. Final readiness and B's review remain pending.

A used Codex GPT-6.1 Terra to review B F-09 contract v1.1 at 783f748: 20 AC and 20 STS, zero unmapped, with the requested ownership, cursor/query, unenrollment and client-state clarifications. A posted C3 on Issue88 after the review; no application tests were run for that document review. B merged Lab7 PR92 at e6043a9 after B review and CI. A imported that staging state into the F-06 worktree, retaining both AI histories and incoming Lab6/B files. F-06 implementation and RED remain pending.

A used Codex GPT-6.1 Terra to expand F-06 preimplementation API tests in 35ab511 and retained actual CI45771490190 RED in 1acf4e9: 220 passed, 4 failed, 0 test skips; foreign-owner 404 also passed on the absent route and therefore did not yet prove enforcement. After retaining RED, A implemented the first scoped owner-only draft-replacement backend using the existing validation function and a transaction/row lock, adding the contracted error code and updatedAt DTO. No Lab6 exercise source or shared validation file was modified. Initial local server build could not find tsc before isolated worktree dependencies were installed; npm ci, Prisma client generation and server TypeScript build then passed. Runtime GREEN, additional boundary/race/UI tests, B review and release remain pending.

## Deliverable 2 F-09 contract preparation - Student B, 25 November 2026

Student B (book6349) used Codex GPT-6 to draft the F-09 response-history contract for Issue #88 on `feature/88-d2-my-responses`, based on the current Issue, D2 plan, shared requirements, and read-only GitHub inspection of the existing response route and authentication/role middleware. The contract is a proposal awaiting A's C3; the enrollment-history policy question remains open for review. No tests, implementation, database, deployment, or application behavior changes were performed in this step. The connected GitHub profile is book6349. The local OneDrive checkout was readable for documents but Git denied access to the repository path, so no local Git diff or status check was available.

A used Codex GPT-6 to prepare the unrouted F-06 editor in 1239b08 and merge current staging into the draft branch. A reviewed and merged B's F-09 PR119 at f46805f after isolated CI; its merge message mistakenly placed the AI credit on the prose line rather than as a recognized trailer, disclosed in Issue88 comment7188637259. F-06 interaction tests, integration and peer review remain pending.

## Lab 6 report consolidation and review fixes — Student A, 27 November 2026

Student A/Punge089 used Codex GPT-6 for Issue #132 to curate preserved UAT/retest/acceptance artifacts, implement a reproducible PDF build/verifier, label historical 26 November status text, move the measured-observation table clear of the footer, and embed C/D acknowledgment plus the two actual B-side Codex reviews. B's files identify Codex GPT-6 Sol under book6349 and explicitly leave human B identity/final decision and revised-file confirmation pending; A does not turn those recommendations into signatures. Earlier A independent Workflow local execution recorded the unchanged full suite19/19, existing SQL rollback and7supplemental PASS across6groups on exact41a8fefa (local revisionN/A), preserving operational failures and runtime differences. No new app test, product-code/schema/workflow change, main merge, cloud deployment or submission is performed by this documentation consolidation. A owns this PR and cannot approve or merge it.

## Lab 6 B owner acknowledgment insertion — Student A, 27 November 2026

A/Punge089 used Codex GPT-6 to append the received B owner-confirmation and ca77 report-review record under Issue132/PR133 without changing A's original decision or earlier B files. The received record confirms B's name/ID and concurrence dated27Nov; exact human-message time is unavailable and receipt was observed by16:18:31ICT, preserved as a bound. B actually checked ca77/PDF76pages and ran25document checks without app rerun, requested this insertion and fresh new-head/CI review, and posted no GitHub review. A updated current report/register/verification expectations accordingly; no B approval of a future PDF, PR merge, app rerun or cloud action is inferred.

## Lab 6 stable submission candidate — Student A, 27 November 2026

At the user's explicit request to finish in one handoff, A/Punge089 used Codex GPT-6 under Issue132 to remove authored draft/not-for-submission presentation, retain the same measured evidence and genuine owner decisions, and keep actual current-file approval/merge/upload records separate. The receipt and verifier distinguish a complete submission candidate from an invented approval/upload. No PDF rebuild is required solely to mark a later review, merge or submission; B reviews the final exact head/hash/current CI once and humans can upload those identical bytes. All original B and C/D files, historic blocks and residual limits remain unchanged; no app test is added or weakened and no source/schema/main/cloud operation is performed.

## Sprint 2 F-06 review preparation - Student A, 27 November 2026

A/Punge089 used Codex GPT-6 to merge staging 5fe00fd into the F-06 feature branch and resolve the disclosure conflict by preserving both histories. The branch merge changes no F-06 behavior or tests. Previous CI run 45856836256 covered c6e708e on the earlier staging base. CI on the integrated head and B's exact-head PR review are required for staging integration.

## Lab 7 Issue #89 current PR #92 and staging readback - Student B, 25 November 2026

Student B/book6349 verified PR #92 head `87971f59da5bc63634bd8ce963667f6a5a8efcb9`, its successful Actions run 45638095728 and tested merge `9b74772155143c0526edf213083dfe011d5629ac` against base `841ad5ca6d62e4f04d8a943d89a4a91e919feeb5`. B inspected job logs showing 219 server, 10 client and 10 browser tests passed, 0 failed/skipped, both builds and Docker passed. B distinguished this from current staging `9bf820ac98a23b9ffd4924ef48ba77fac1c7fc35`, which later advanced when PR #112 merged. B updated only Issue #89 metrics, readiness, source snapshot and this append-only disclosure. No local application tests, UAT, live migration, release or deployment were performed. Lab 7 remains separate from D2.

## Lab 7 Issue #89 staging integration - Student B, 27 November 2026

Student B/book6349 used Codex GPT-6 to compare PR #114 head `4b2dafb9172d3c20c49c283fb06124aef4d8f3c4` with current `sprint-2-staging` `5fe00fd3e065cc6fb0cb1edd0aaf80ae5bfbd347`, and to prepare a merge preserving the staging tree, all Lab 6/Lab 7 files, and both students' AI-use declarations. The three Issue #89 metric/readiness source files retain B's reviewed content; their dated 25 November readbacks remain historical. No application tests, UAT, migration, release, or deployment were run during this integration; current-head CI and A's review remain pending.

## Separate Lab 7 submission planning - Student A,25November2026

Under Issue94, A's Codex GPT-6 separated Lab7's execution plan, A-D evidence/metrics/PDF checklist and supplied announcement/source inventory from D2 planning PR91 at the user's explicit request. Original source image/manifest bytes and historical coordination commit1354a2a are preserved. Lab7 retains distinct feature Issue87/PR92 and proposed B metric/readiness Issue89. D2 has its own plan/checklist/PDF/upload. No final PDF, feature implementation, runtime test, B acceptance, deployment or submission is claimed. B reviews this exact documentation PR and works under B own authority.

## Lab 7 planning recheck - Issue #94, Student A, 27 November 2026

A/Punge089 used Codex GPT-6 to merge current staging into PR #95, preserve the source bytes and both students' AI-use entries, and update the planning and evidence checklist from the recorded Lab 6 decision and PR #92 staging evidence. B/book6349 approved the earlier planning head. B's review of the refreshed head and the Lab 7 release, deployed checks and submission remain pending.

## Lab 7 planning reference refresh - Issue #94, Student A, 28 November 2026

After B's review of PR #95, A/Punge089 used Codex GPT-6.2 Sol to correct report pointers and confirm the interim metrics merge. The Lab 7 release and final deployed evidence remain pending.

## Sprint 2 F-07 contract proposal — Student B, 27 November 2026

B/book6349 used Codex GPT-6 Sol to draft the four-type F-07 contract for Issue #134 after reading the current staging schema, authoring/response/summary/history paths, F-06/F-09 handoff, SRS and D2 brief. B owns this proposal and A reviews it. The proposal separates Sprint 2 aggregate text counts from the later F-13 raw-text view. No F-07 tests, implementation, migration, runtime result or C3 acceptance are claimed in this contract work block.

## F-07 independent owner-create RED — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to add two test-only TEST-140 cases at `server/tests/api/extendedQuestionTypes.test.ts`, covering persisted owner creation of TEXT and MULTI_CHOICE. The initial CI attempt exposed an unawaited synthetic-login helper; B corrected the test harness before accepting the RED. Current-staging CI 46045085095 then ran the server `npm test` suite with 272 passed and the two expected new-type assertions failing (400 received, 201 expected), zero skipped tests; downstream client, builds, browser and Docker steps were skipped. The test, output and run JSON were committed before implementation. No application/schema/migration code or local database was changed; local execution was unavailable in the isolated checkout.

## F-07 owner-create implementation — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to implement the first independent TEST-140 owner-create slice under Issue #134: add TEXT and MULTI_CHOICE to the Prisma question enum, add the corresponding PostgreSQL enum migration, and accept those types in the existing owner-create validator. The shared F-06 editor, answers, response/history APIs and summaries remain outside this checkpoint. Local execution of the API tests is blocked because no isolated PostgreSQL database or Docker daemon is available; the current CI result is pending.

## F-07 validator regression follow-up — Student B, 28 November 2026

CI run 46050620679 on head `4c9b90a` passed 273 server tests and failed the pre-existing TEST-11 case that classified `TEXT` as an unknown type. B/book6349 used Codex GPT-6.2 Sol to change that test input to unsupported `UNKNOWN`, preserving its invalid-type and field-error assertions. The focused validator suite passed 27/27 locally. The database-backed TEST-140 suite awaits CI because this checkout has no isolated PostgreSQL database and Docker is unavailable. No test was disabled or removed.

## F-07 TEST-140 implementation CI — Student B, 28 November 2026

CI run 46051024962 tested implementation head `d8debf7fc106a80081367ba935c0f874cb9f17b9` merged with staging `2f99a06b531c95b9b0a86b2b082f53d4974ee046`. Server passed 274/274, client 23/23 and browser 12/12 (309 total), with 0 failures and 0 skipped tests. Prisma migrations, both builds and Docker passed. Codex GPT-6.2 Sol assisted B/book6349 with the enum migration and validator change. The wider F-07 edit/answer/history/summary slices remain pending their RED evidence and implementation.

## F-07 extended answer path — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to add test-first RED coverage for draft replacement, text/multi-choice validation, response persistence and own-history readback, and aggregate-only summaries. Commit `ab64818` records those server tests and RED output before implementation; the focused validator/summary run had 10 failures and 19 passes out of 29, with zero skips. CI run `46056748884` on that test-only commit applied migrations and seeded PostgreSQL, then reported 276 passed and 12 expected failures out of 288 server tests, with zero skips; client/build/browser/Docker steps stopped after the RED server suite. The implementation then added the composite database relation test, an additive text/selection migration, typed API validation/persistence/readback, owner summaries in a repeatable-read snapshot, and the owner/respondent UI. Prisma validation, server type checking, the focused 29-test unit run, and the full 27-test client suite/build pass locally. Exact-head CI run `46057466481` applied migrations and seed, then reported 289 passed and 3 failed out of 292 server tests, with zero skips; all three exposed an invalid explicit `questionId` in nested selection creation. CI run `46058029214` then passed the migration, server 292/292, client 27/27 and both builds, but the browser suite had 12 passed and one E2E timeout because the owner sign-in redirect was not awaited before opening the summary. The follow-up removes the redundant nested `questionId`, adds the owner-route wait, and omits blank optional text from the client payload. A database-backed local attempt ran 62 tests but failed before their assertions because the local `classpulse_test` credentials were rejected; updated exact-head PostgreSQL/API/browser verification is pending CI. No test was skipped, disabled, focused or weakened.

## Lab 7 release review status corrections - Issue #94 follow-up, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to verify B's prior C3 and planning approval/merge and correct the two stale release document statuses identified in PR #143. Announcement provenance and release/deployed gates remain intact.

## F-07 extended answer path — exact-head GREEN — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to complete F-07 draft edit, TEXT/MULTI_CHOICE answer validation and persistence, own-history details, identified aggregate summaries, and corresponding UI. Exact-head CI run 46058610015 tested head f861bcdba583da1d60dc1a1da10096781744f090 (CI merge commit 01d8320cb63b4e0905afd88d67243b20c6534252; staging base ac630fb4a7e465a5410beb2cccb24f91255d8cd0). It passed migrations, 292 server tests, 27 client tests and 13 browser tests (332 total; zero failed or skipped), both builds and Docker. Run 46058029214 had 12 browser tests pass and one owner-summary route timeout; the E2E test now waits for the /owner redirect and the exact-head rerun passed all 13. Local PostgreSQL-backed API execution remains unavailable because local classpulse_test authentication was rejected before assertions; CI's isolated PostgreSQL migration and API suites passed. The earlier expected-red results remain recorded in the RED evidence. No tests were disabled, focused or weakened.

## Lab 6 report revision 2 - Student A, 28 November 2026

Under Issue #146, Student A/Punge089 asked Claude Opus 5.5 (Anthropic, in the Claude desktop app) to check the submitted Lab 6 PDF against the handout and repository, then to revise the report. Claude edited `tools/lab6/build_report.py` to state the AC-04 acceptance basis in Part D and on the cover, add the complete WF-BUG-001 outgoing report table in Part C from the retained confirmation/retest records, add a dedicated AI-use declaration, and state the exercise-selection reason and the coverage review required by the instructor clarification. It rebuilt the PDF and receipt and ran `tools/lab6/verify_report.py`. No test result, decision, finding, evidence file, application code, schema, workflow, main, tag or deployment changed, and no application test was rerun. B must review the exact head and PDF hash; A cannot approve or merge this A-authored PR. Humans upload the reviewed PDF to LEB2.

## Final Lab 7 metrics and readiness refresh - Issue #89, Student B, 28 November 2026

B/book6349 used Codex GPT-6 to reconcile the final Issue #89 metrics, readiness and retrospective with main release 8316f27, deploy run 46050688714, and A's sanitized production receipts from PR #104 head b75f410. B authored the dated metrics evidence file and refreshed the three Issue #89 records. A performed and reported the production API check and GCP Console readbacks; B did not rerun application tests, perform UAT, use GCP, or submit to LEB2. The live developer check is not described as independent UAT. Final PDF review and human LEB2 submission remain pending.

## F-07 exact-head CI after staging sync — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to synchronize F-07 with current sprint-2-staging at ac630fb, preserve the F-07 history and both incoming partner disclosures in docs/ai-use.md, then verify the merged head. CI run 46060277302 tested head 37e0214bad863cc5c95c927f6e5930b3c65ab6fa (CI merge commit 81da3ae): migrations passed; server 292/292, client 27/27 and browser 13/13 (332 total, zero failed/skipped); both builds and Docker passed. The merge-tree found only the shared AI-use disclosure conflict; three trailing-whitespace lines reported by git diff --cached --check were in untouched upstream evidence/lab-06/finalization-20261127/artifact-verification.json and remain unchanged. Local DB-backed API tests remain unable to authenticate before assertions; exact isolated-PostgreSQL CI passed.

## F-07 null-character validation follow-up — Student B, 28 November 2026

B/book6349 used Codex GPT-6.2 Sol to add TEST-143 and TEST-145 for PostgreSQL-incompatible U+0000 text answers. Test-only commit `8b10f9a` and CI run `46105990128` recorded both expected failures: server 292 passed, 2 failed, 0 skipped; migrations passed and later workflow steps were skipped after the RED. Fix commit `60647da` rejects NUL with a field-level 400 before persistence. The focused validator suite passed 22/22 locally. Exact-code-head CI run `46106476724` tested merge `ed44a88` on staging `ac630fb`: server 294/294, client 27/27, browser 13/13 (334 total), 0 failed/skipped; migrations, both builds and Docker passed. Local database-backed execution remains blocked because this worktree lacks a configured separate `classpulse_test` database. No tests were disabled, focused or weakened.

## Sprint 2 F-08 contract preparation - Student A,25November2026

Under Issue96, A's Codex GPT-6.1 Sol read current shared contracts and deadline-free survey/response routes, then drafted scheduled closing with exact UTC boundaries, locked response admission, owner-only configuration and explicit future-deadline integration with Lab7 reopening. AC180-189 and TEST180-194 are design only. B must review the proposed derived availability behavior and C3 before tests; any affected Lab7 contract revision needs separate scope/review. No new test/schema/application code, runtime result, B agreement, cloud mutation, deployment or PDF submission is claimed. Earlier model declarations describe their own dated work and are preserved.

## F-08 execution inventory after actual C3 - Student A, 25 November 2026

A's Codex GPT-6.1 Sol recorded B's actual C3 7159683176 in F-08 contract v1.1, read the proposed Lab7 implementation d1b41c3 without editing it, and identified the authoritative submission-read/row-lock and shared timestamp integration points. The already-contracted CLOSING_TIME_PASSED discriminant file was added to Issue96's Files list before implementation. A imported reviewed staging documentation, preserving all incoming Lab6/B sources and both complete AI declarations. No F-08 tests, application/schema/workflow, database, cloud or deployment operation was performed. The separate #87 contract addendum/review and serialized integration remain prerequisites; B's initial C3 is not fabricated approval of that future change.

## Sprint 2 F-08 independent RED - Student A, 27 November 2026

A/Punge089 used Codex GPT-6 under Issue #96 to write TEST-180 from B's reviewed test design before implementation. The disposable CI server suite on test-only eb198dd produced 239 passes, one expected missing-route failure, and zero test skips. The assertion output and skipped workflow steps are retained under evidence/sprint-2/F-08. The separate reopen addendum, shared implementation slot, same-test GREEN, B review and release remain pending. F-08 product code, schema and workflows were untouched.

A/Punge089 used Codex GPT-6 on #96 to prepare proposed F-08 contract v1.2 in response to B's #131 review. The new text specifies validation precedence, successful lifecycle updates to the schedule token, both lock orderings and stable TEST-195–198 coverage. TEST-180 and its retained RED were preserved. Integrated C3, dependent tests and product work remain pending.

## F-08 scheduling backend - Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol under Issue #96 after B/book6349 reviewed the cutoff and reopen contracts and F-07 staged. A implemented the deadline migration and owner and respondent backend behavior. A retained the original F-08 RED, ran the same tests with disposable PostgreSQL, and extended the exact TEST-20 owner-list object to assert the three contracted fields while preserving every prior assertion. Browser controls and further deadline-boundary, rollback and release verification remain open.

A/Punge089 used Codex GPT-6.2 Sol to implement the F-08 owner closing-time form and respondent deadline display after preserving the browser RED. The form sends a canonical UTC timestamp from the browser's named local time zone and retains input on failed or stale writes. The existing server remains authoritative for submissions.

## Lab7 report source assembly - Issue101, Student A,25November2026

A/Punge089 used Codex GPT-6.1 Sol to reread all7 pages of the supplied Lab7 rubric and assemble a separate source-only report draft from pinned committed sources, actual GitHub C3/PR/CI metadata and complete sanitized current suite outputs. It embeds old/new relevant spec/contract/impact/12AC/15STS, actual pre-code dates/C3, original missing-behavior RED setup/assertions and unchanged-block proof, bounded actual code/migration, regression counts,3 previously inspected original CI screenshots,26 historical metric rows,15 fully paginated branch-CI outcomes, a57word interpretation and honest readiness/debt/retrospective/contribution gaps. B's existing metric/readiness files were inputs and were not changed. Current code review/main/deployed/accepted-baseline/PDF evidence remains PENDING; no final PDF or submission is claimed.

The offline builder verifies36 input hashes;61 source/chronology/same-test/coverage/count/figure/draft-boundary checks pass. Two historical source copies receive declared trailing-whitespace/EOF normalization with original byte hashes preserved; scoped input attributes prevent Windows CRLF conversion. Report Markdown SHA256 uses canonical UTF8/LF, not a final PDF hash. A syntax/context mismatch in an uncommitted report patch and an unsupported wildcard/native-shell read were corrected before checks; neither was an application test or RED. No application/server/database/browser/cloud/LEB2 operation was run for report assembly, and no independent UAT or teammate approval was invented. Mandatory docs-branch CI remains separate from the pinned feature candidate's219server/10client/10browser result.

A made every report-input text read explicitly UTF8 so the source capture/checker is portable across Windows locale defaults. Rebuilding/checking without a forced UTF8 interpreter flag still passes61/0/0; the report/input hashes and snapshot are unchanged. This is a document-tool portability correction, not an application/test change or new runtime execution.

## Lab7 working PDF layout - Issue101 v0.2, Student A,25November2026

A's Codex GPT-6.1 Sol rendered the already-pinned report source as a separate29page WORKING DRAFT PDF with A-D page ranges/internal links, repeated table headers, embedded fonts, visible NOT READY footer on every page and original CI screenshots on large evidence sheets. Evidence data/snapshot and all36input hashes are unchanged. The document source checker remains61/0/0; its banner expectation was versioned from source-only v0.1 to working-draft v0.2, without changing application/test expectations. Renderer/structural checks verify all29pages bounded/nonblank,4unique correct Part destinations, correct ranges and3 original screenshot pixel payloads. Two consecutive renders have identical PDF SHA80c977a1e9a5bcda9c0d5d24032d85d5df74308210ef09830bf1a5d7ca2abdbb; invariant PDF metadata is not an execution timestamp.

A rendered every latest page with Poppler and visually inspected8 contact sheets covering all29pages, plus pages2/11/22/27 at full resolution. The initial31page layout had2unwanted blank pages from template switches and tight/orphaned headers; these were corrected before publishing. An initial validator assumed one link annotation per Part; wrapped text legitimately creates multiple rectangles to the same target, so it now verifies exactly the4unique correct destinations. Final inspection found no clipping/overlap/missing glyph or unwanted blank page. This is agent layout QA only, not B's final PDF review, human UAT, main/deployed acceptance or submission. No app/Lab6/B-owned metric, database, local server, cloud or deployment operation was performed.

The first staged diff check correctly stopped before commit because Git detected the ASCII85 PDF as text and flagged valid PDF/xref trailing spaces. A clarified Issue101 Files and added narrow binary attributes for the two named Lab7 PDF artifacts, preserving the original PDF bytes/hash and preventing CRLF conversion. No PDF whitespace was edited, no application test/check was weakened, and no failed commit was made.

## Lab 7 accepted baseline and staging report refresh - Issue #101, Student A, 27 November 2026

A/Punge089 used Codex GPT-6 to verify the accepted ClassPulse Lab 6 baseline and preserved old lifecycle blobs, read B's genuine review and staging merge of #92, match the GitHub CI checkout tree to the staging merge, and rebuild and inspect the 30-page Lab 7 draft. B/book6349 authored the C7 review and merged #92. D issued the Lab 6 decision, and C acknowledged it. A reconciled the report's evidence and prepared the release verification cases. The report work has 71 passing document checks. CI runtime counts cited for #92 are GitHub Actions readbacks. Lab 7 deployment, final PDF approval and submission remain pending.

## Lab 7 interim metrics integration readback - Issue #101, Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to verify B's interim metrics PR #114 staging merge and compare the reviewed CI checkout tree with the actual merge tree. A recorded the first attempt's TEST-179 timeout and skipped steps, as well as the full successful rerun, in the v0.4 Lab 7 draft. A rebuilt the document, ran 72 source checks and inspected the changed PDF pages after comparing all 30 page bodies to v0.3. The final deployed scope and B's final report review remain pending.

## Lab 7 release evidence - Issue #101, Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to reconcile the approved release PR, the actual main merge and its GitHub deployment logs. A recorded automation results separately from the pending Cloud Run revision and live application checks. B approved and merged the release.

## Lab 7 Cloud Run and legacy response readback - Issue #101, Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to read the existing Cloud Run revision and migration execution, compare image manifests, and read one older response using a synthetic account. A retained only the named release facts and checked values; no application business records or cloud settings were changed. Live checks requiring a dedicated reopened survey are pending.

## Lab 7 live reopen and preservation - Issue #101, Student A, 28 November 2026

A/Punge089 authorized Codex GPT-6.2 Sol to use the three synthetic roles for a dedicated deployed behavior check. A entered the shared credential privately. The run wrote only a new synthetic survey and its test response and lifecycle, then logged out all three accounts. A verified the before/after Cloud Run revision. The report embeds the sanitized receipt. B's independent report review and final metrics remain pending.

## Final Lab 7 report candidate - Issue #101, Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to review and merge B's #148 metrics, reconcile source hashes and package the Lab 7 report for exact PDF review. B authored the refresh. Independent Lab 7 UAT remains unrecorded, and B's final PDF review and the human submission receipt are tracked separately.

## Lab 7 report v1.1 review - Student A, 28 November 2026

Under Issue #101 / PR #104, Student A/Punge089 asked Claude Opus 5.5 (Anthropic, Claude desktop app) to check the v1.0 Lab 7 PDF against the seven-page assignment and the supplied announcement, then fix supported gaps. Claude edited `tools/lab7-report/build_source.py` (plus version labels in the renderer/checkers and the C3 word-count check), pinned B's verbatim release PR #143 reviews as a new hashed input, and regenerated the report Markdown, evidence index and PDF. Changes: release scope and unrelated Sprint 2 work in B6, B's #143 review text, the C3 review time in Bangkok, an action-oriented C3 interpretation with owner, owners/actions for open readiness items, report submission separated from readiness, and a shorter Lab 6 paragraph in D2. B's metrics source files and all earlier pinned inputs are unchanged. No test result, decision, application code, main, deployment or LEB2 action changed. B reviews the exact PDF hash; A cannot approve or merge.

## Sprint 3 F-12 CSV export contract — Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to draft the proposal and map FR-17, access controls, anonymous dependencies and the identified-only first slice to AC/TEST-240–248 on #138. B/book6349 is the requested independent reviewer. No feature tests or implementation were written and no runtime export was executed in this contract block.

## F-12 identified CSV API slice - Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol for the owner-only identified CSV route, bounded read snapshot and encoding. B/book6349 reviewed the contract, and advised using the already scoped owner-summary router after F-07 staged. The same two API assertions from test-only a819fbf ran locally against disposable PostgreSQL after the route was mounted. This checkpoint covers the identified API only. Client download, full answer-type coverage and anonymous export remain open.

A/Punge089 used Codex GPT-6.2 Sol for the F-12 owner browser download and retry and the deterministic API snapshot test. Playwright repeated TEST-247 unchanged from its retained failing checkpoint. The concurrent PostgreSQL check used a disposable database and real synthetic owner/respondent sessions. The D2 slice covers identified rating and single-choice surveys. Additional types and anonymous export remain open.

A/Punge089 used Codex GPT-6.2 Sol to address B's F-12 C7 by adding the agreed serializer unit file, capturing two actual RED cases and correcting spreadsheet-prefix handling. The same test cases passed with the full isolated server suite.

## Sprint 2 F-10 contract proposal — Student A, 27 November 2026

A/Punge089 used Codex GPT-6 on #135 to draft the F-10 contract for FR-14 and FR-15 after B confirmed capacity for F-07. The proposal defines section ownership, shared admission rules, current-roster rate, historical preservation and test designs. A is the driver and B reviews. No new application/test code or runtime result is claimed. Shared implementation remains sequenced after F-07 and F-08.

## F-10 section eligibility and response rate - Student A, 28 November 2026

A/Punge089 used Codex GPT-6.2 Sol to implement the section storage, owner configuration, current cohort admission, section snapshot, rate and UI after F-08 staged. B/book6349 approved the v1.0 contract. A retained the initial test failures, resolved generated-client compatibility with the preserved Lab 6 fixture, and tested isolated PostgreSQL and the client. Browser and required exact-head CI are recorded separately.

A/Punge089 used Codex GPT-6.2 Sol to add the executable migration and owner UI tests requested by B in exact-head PR review. A ran both focused suites and built both applications before requesting re-review.

A/Punge089 used Codex GPT-6.2 Sol to reproduce the owner-summary scale failure, retain the failing API test, and change how selection rows are loaded within the existing transaction. A reran the unchanged test after the correction.

## D2 verification gap closure (#153) — Student A, 29 November 2026

A/Punge089 asked Claude Opus 5.5 (Anthropic, Claude desktop app) to audit the D2 review PDF, then close the gaps it found. Claude wrote the F-08 TEST-183/185/187/189/190/192/196/197/198 and F-10 TEST-207/209 verification cases, plus the TEST-191 migration rehearsal. It ran them on disposable PostgreSQL against the unchanged implementation and recorded the results in `evidence/sprint-2/F-08/d2-verification-153.md`. No application source, schema or deployment changed. A asked for and submits the work. B/book6349 is the independent reviewer of the exact head. Claude does not approve or merge.

## D2 baseline document update (#153) — Student A, 29 November 2026

A/Punge089 asked Claude Opus 5.5 (Anthropic, Claude desktop app) to bring `docs/srs.md` (v1.3), `docs/features.md` (v1.2), `docs/system-sds.md` (v1.4) and `docs/traceability.md` (v1.7) in line with the D2 candidate `567b4fc`. The update records the accepted Lab 7 revision, the identified-only F-12 decision (D-09), the live deployment, the Sprint 2 as-built additions, a complete current FR/BR/NFR verification matrix and the current gaps. History and IDs are preserved. B/book6349 owns the SDS and reviews the exact head. Claude does not approve or merge.

A/Punge089 used Codex GPT-6.2 Sol to revise TEST-209 after B/book6349 requested a deterministic snapshot check on PR #154. Codex ran the section eligibility suite on disposable PostgreSQL with the production implementation and a Read Committed negative control in a detached worktree. The temporary production-source mutation was restored. A submits the test and evidence, and B reviews the replacement head.

## TEST-32 logout synchronization follow-up (Issue #126, PR #129)

A used Codex GPT-6 to inspect the private CI trace and propose the TEST-32 logout synchronization fix. The trace is consistent with an early second login, and the root cause remains unconfirmed. B reviewed the wait for the actual logout response and login URL and requested an up-to-date merge candidate. A used Codex GPT-6.2 Sol to sync the branch to current staging and rerun verification. B retains review and merge responsibility.

## Final Delivery consolidation, Student A, 10 December 2026

A used OpenAI Codex GPT-6 to consolidate release, test, and benchmark evidence and prepare the T32 documentation for B's review. The assistant prepared the UAT case pack and sent its link in the existing team Discord channel at A's direction. A signed in privately and dispatched the same-release deploy workflow. Codex read the same synthetic survey before and after it, checked the Cloud Run revision and migration status, and recorded the G3 match. Independent human acceptance remains pending. A's assistant did not approve or merge the T32 change.

Sprint 3 disclosures by feature: [F-11](../evidence/sprint-3/F-11/ai-use.md), [F-12](../evidence/sprint-3/F-12/ai-use.md), [F-13](../evidence/sprint-3/F-13/ai-use.md), and [F-14](../evidence/sprint-3/F-14/ai-use.md). These records preserve the author, review and merge evidence for the corresponding work.
