"""ClassPulse Final Delivery status: one read-only snapshot of who must do what next.

Run from the repository root:  python tools/final_status.py
It only READS GitHub through the gh CLI (no writes). Both agents run it at the start of every tick,
so both sides compute the same picture from the same facts instead of asking each other.
"""
import json
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding="utf-8")
REPO = "Punge089/classpulse"
SIDES = {"Punge089": "A", "book6349": "B"}
START = "2026-12-07"            # work merged before this date belongs to earlier deliverables
FREEZE = datetime(2026, 12, 11, 5, 0, tzinfo=timezone.utc)   # Fri 11 Dec 12:00 Thai time
PING_H, ESCALATE_H, MAX_ROUNDS = 2, 4, 2

# id, owner, title, match, deps.  match: "pr:<n>" | "head:<prefix>" (use {T} for the tracking Issue) |
# "release" | "gate:<key>" (checkbox "- [x] <key>" in the tracking Issue body)
TASKS = [
    ("T02", "A", "Setup PR: AGENTS/CLAUDE authority, tools/final_status.py", "head:feature/{T}-final-setup", []),
    ("T03", "A", "#142 F-06/F-07 draft compatibility (approved, B merges)", "pr:142", []),
    ("T04", "A", "#129 TEST-32 logout flake fix (#126)", "pr:129", []),
    ("T05", "A", "#131 F-08 reopen contract: merge or close with reason", "pr:131", []),
    ("T06", "A", "#125 F-13 contract (C3 done): ready + B merges", "pr:125", []),
    ("T07", "A", "#99 F-14 contract + benchmark tool: ready + B merges", "pr:99", []),
    ("T11", "A", "F-11 anonymous mode RED->GREEN (PR #141)", "pr:141", []),
    ("T12", "A", "F-12 anonymous export + all types RED->GREEN", "head:feature/138-f12-full", ["T11"]),
    ("T13", "B", "F-13 filters + text answers RED->GREEN", "head:feature/124-f13-analysis-filters", ["T06"]),
    ("T14", "B", "F-14 states + 375px RED->GREEN", "head:feature/98-f14-hardening", ["T07"]),
    ("T20", "HUMAN-A", "Book Workflow team Final UAT for Sat 12 Dec", "gate:UAT-BOOKED", []),
    ("T21", "A", "Release PR staging -> main (B merges)", "release", ["FREEZE"]),
    ("T22", "HUMAN-A", "G2/G3 deploy run + Console readback", "gate:G3", ["T21"]),
    ("T23", "B", "F-14 final benchmark on release commit", "head:feature/98-f14-final-benchmark", ["T22"]),
    ("T31", "HUMAN-AB", "UAT: Workflow team + cross-tests, re-tests recorded", "gate:UAT", ["T20", "T22"]),
    ("T32", "A", "Final docs PR (SRS/SDS/features/trace/DoD/defects/README)", "head:feature/{T}-final-docs", ["T22"]),
    ("T33", "HUMAN-A", "G4 tag v3.0.0-final on deployed main", "gate:G4", ["T31", "T32"]),
    ("T34", "B", "B exact-file PDF approval (SHA-256)", "gate:PDF-B", ["T33"]),
    ("T35", "HUMAN-AB", "G5 video recorded together + YouTube unlisted", "gate:G5", ["T22"]),
    ("T36", "HUMAN-A", "G6 LEB2 upload", "gate:G6", ["T34", "T35"]),
]

DO_AHEAD = {
    "A": ["Prepare the Workflow team UAT case pack (Lab 6 cases + F-11..F-14, URL, version, result template)",
          "Draft final PDF sections from merged evidence (Parts B, C appendices, D setup)",
          "Prepare UAT checklists for F-13/F-14 (for A) and F-11/F-12 (for B) from Lab 6 cases",
          "Draft traceability rows and defect/debt register for merged work",
          "Write tests or evidence for the next ready step of your own feature"],
    "B": ["Measure current screens for NFR-07/NFR-10 and record findings in evidence/sprint-3/F-14/",
          "Write RED tests for the next F-13/F-14 acceptance criterion",
          "Draft B's contribution rows and F-13/F-14 traceability rows for the final docs",
          "Read F-11/F-12 contracts and prepare to run their UAT cases"],
}


def gh(*args):
    for attempt in range(4):   # GitHub sometimes answers 502; retry before giving up
        out = subprocess.run(["gh", *args], capture_output=True, text=True, encoding="utf-8")
        if out.returncode == 0:
            return out.stdout
        time.sleep(5 * (attempt + 1))
    sys.exit(f"gh failed after retries: {' '.join(args)}\n{out.stderr.strip()}\n"
             "GitHub may be down: do DO-AHEAD work from your last known state and retry next tick.")


def hours_since(ts):
    return (datetime.now(timezone.utc) - datetime.fromisoformat(ts.replace("Z", "+00:00"))).total_seconds() / 3600


def main():
    me_login = gh("api", "user", "--jq", ".login").strip()
    me = SIDES.get(me_login)
    if not me:
        sys.exit(f"Unknown login {me_login}: run as Punge089 (A) or book6349 (B).")
    other = "B" if me == "A" else "A"
    staging = "sprint-2-staging"   # CI (ci-docker.yml) only runs on PRs into sprint-2-staging and main

    fields = ("number,title,headRefName,baseRefName,state,isDraft,author,reviewDecision,reviews,"
              "reviewRequests,headRefOid,statusCheckRollup,mergedAt,updatedAt,labels")
    prs = json.loads(gh("pr", "list", "-R", REPO, "--state", "all", "--limit", "200", "--json", fields))
    issues = json.loads(gh("issue", "list", "-R", REPO, "--state", "all", "--limit", "200",
                           "--json", "number,title,state,labels,body"))
    track = next((i for i in issues if i["title"].startswith("Final Delivery")), None)
    T = str(track["number"]) if track else "TRACK"
    body = (track or {}).get("body") or ""
    gates_done = {line.split("]", 1)[1].strip().split()[0] for line in body.splitlines()
                  if line.strip().lower().startswith("- [x]") and "]" in line}

    def ci(pr):
        required_checks = [
            check for check in (pr.get("statusCheckRollup") or [])
            if check.get("name") == "test-and-docker"
        ]
        if not required_checks:
            return "no-CI"
        completed = [check for check in required_checks if check.get("status") == "COMPLETED"]
        if any(check.get("conclusion") != "SUCCESS" for check in completed):
            return "CI-FAIL"
        if len(completed) == len(required_checks):
            return "CI-green"
        return "CI-running"

    def side(pr):
        return SIDES.get(pr["author"]["login"], "?")

    def latest_review(pr, by_side):
        rs = [r for r in pr.get("reviews") or [] if SIDES.get(r["author"]["login"]) == by_side
              and r["state"] in ("APPROVED", "CHANGES_REQUESTED")]
        return rs[-1] if rs else None

    def pr_status(pr):
        if pr is None:
            return "not started"
        if pr["state"] == "MERGED":
            return "DONE (merged)"
        if pr["state"] == "CLOSED":
            return "closed without merge"
        if pr["isDraft"]:
            return f"draft ({ci(pr)})"
        rev = latest_review(pr, "B" if side(pr) == "A" else "A")
        head = pr["headRefOid"]
        if rev and rev["commit"]["oid"] == head:
            return f"{'APPROVED' if rev['state'] == 'APPROVED' else 'CHANGES REQUESTED'} at head ({ci(pr)})"
        return f"in review, head {head[:7]} not yet reviewed ({ci(pr)})"

    def find_pr(match):
        if match.startswith("pr:"):
            n = int(match[3:])
            return next((p for p in prs if p["number"] == n), None)
        if match == "release":
            cands = [p for p in prs if p["headRefName"] == staging and p["baseRefName"] == "main"
                     and (p["state"] == "OPEN" or (p["mergedAt"] or "") >= START)]
        else:
            prefix = match[5:].replace("{T}", T)
            cands = [p for p in prs if p["headRefName"].startswith(prefix)
                     and (p["state"] == "OPEN" or (p["mergedAt"] or "") >= START)]
        return max(cands, key=lambda p: p["number"]) if cands else None

    status, done = {}, set()
    now = datetime.now(timezone.utc)
    if now >= FREEZE:
        done.add("FREEZE")
    for tid, owner, title, match, deps in TASKS:
        if match.startswith("gate:"):
            st = "DONE" if match[5:] in gates_done else "open (human)"
            pr = None
        else:
            pr = find_pr(match)
            st = pr_status(pr)
        if st.startswith("DONE"):
            done.add(tid)
        status[tid] = (owner, title, st, pr, deps)
    if all(t in done for t in ("T11", "T12", "T13", "T14")):
        done.add("FREEZE")   # everything merged early: release may start before the freeze time

    print(f"ClassPulse Final status {now + timedelta(hours=7):%Y-%m-%d %H:%M} Thai | you are {me} ({me_login}) | staging={staging}"
          f" | tracking Issue={'#' + T if track else 'NOT CREATED'} | freeze {'PASSED' if now >= FREEZE else 'Fri 11 Dec 12:00 Thai'}")
    print("\nTASK GRAPH")
    for tid, (owner, title, st, pr, deps) in status.items():
        blocked = [d for d in deps if d not in done]
        ref = f" PR #{pr['number']}" if pr else ""
        print(f"  {tid} [{owner:8}] {st:45} {title}{ref}" + (f"  (blocked by {', '.join(blocked)})" if blocked and not st.startswith("DONE") else ""))

    now_q, waiting, escalate = [], [], []
    for p in prs:
        if p["state"] != "OPEN" or p["isDraft"] or p["baseRefName"] not in (staging, "main", "sprint-2-staging"):
            continue
        if p["author"]["login"].startswith("dependabot"):
            continue
        s, head = side(p), p["headRefOid"]
        rounds = sum(1 for r in p.get("reviews") or [] if r["state"] == "CHANGES_REQUESTED")
        note = f" [round limit reached: approve unless correctness/security defect; log the rest as a follow-up Issue]" if rounds >= MAX_ROUNDS else ""
        if s == other:
            rev = latest_review(p, me)
            if rev and rev["commit"]["oid"] == head and rev["state"] == "APPROVED":
                if ci(p) == "CI-green":
                    now_q.append((1, f"MERGE PR #{p['number']} (you approved head {head[:7]}, CI green; merge commit)"))
                else:
                    waiting.append(f"PR #{p['number']} approved by you, waiting for CI ({ci(p)})")
            elif rev and rev["commit"]["oid"] == head:
                waiting.append(f"PR #{p['number']}: you requested changes at {head[:7]}; {other} must fix")
            else:
                now_q.append((1, f"REVIEW PR #{p['number']} at head {head[:7]} ({ci(p)}) - {p['title'][:60]}{note}"))
        elif s == me:
            rev = latest_review(p, other)
            if rev and rev["commit"]["oid"] == head and rev["state"] == "CHANGES_REQUESTED":
                now_q.append((2, f"FIX PR #{p['number']}: {other} requested changes at {head[:7]}{note}"))
            elif ci(p) == "CI-FAIL":
                now_q.append((2, f"FIX CI on your PR #{p['number']} at {head[:7]}"))
            else:
                h = hours_since(p["updatedAt"])
                what = "merge" if rev and rev["commit"]["oid"] == head else "review"
                line = f"PR #{p['number']} waiting for {other} to {what} ({h:.1f} h since last update)"
                waiting.append(line)
                if h >= ESCALATE_H:
                    escalate.append(f"{line}: add label blocked:human and notify your human ONCE")
                elif h >= PING_H:
                    escalate.append(f"{line}: post ONE short ping on the PR if you have not pinged since its last update")

    for tid, (owner, title, st, pr, deps) in status.items():
        if st.startswith("DONE"):
            continue
        blocked = [d for d in deps if d not in done]
        if owner == me and not blocked and (pr is None or pr["isDraft"]):
            now_q.append((3, f"CONTINUE {tid}: {title}" + (f" (PR #{pr['number']})" if pr else " (create branch)")))
        elif owner == me and blocked:
            waiting.append(f"{tid} blocked by {', '.join(blocked)} - do not wait, take the next item")
        elif owner.startswith("HUMAN-") and me in owner.split("-", 1)[1] and not blocked:
            escalate.append(f"{tid} needs your human: {title} (write exact steps in autopilot/gates.md, notify once)")

    print(f"\nDO NOW ({me}): do ALL of these this tick, in order; re-run this tool after each finished item;"
          " work on another item while CI runs; stop only when everything left is blocked")
    for i, (_, line) in enumerate(sorted(now_q, key=lambda x: x[0]), 1):
        print(f"  {i}. {line}")
    for j, line in enumerate(DO_AHEAD[me], len(now_q) + 1):
        print(f"  {j}. DO-AHEAD: {line}")
    print("\nWAITING (never idle on these)")
    for line in waiting or ["nothing"]:
        print(f"  - {line}")
    print("\nPING / ESCALATE / HUMAN")
    for line in escalate or ["nothing"]:
        print(f"  - {line}")


if __name__ == "__main__":
    main()
