# F-12 Final Delivery AI use

- A (Punge089) used Codex GPT-6.2 Sol on the contract and Codex GPT-6 for the v1.3 privacy revision, test design, implementation and local verification. The previous identified-only evidence remains part of PR #139.
- B (book6349) identified the anonymous answer-row conflict in #138 and approved the v1.3 whole-survey aggregate contract at f1a2ec2 in C3. That review covered the contract and source boundary. B's code review and merge decision for the full implementation remain pending.
- A preserved and committed the failing tests and red evidence at 0162624 before implementation. The project uses disposable PostgreSQL and synthetic fixtures for all local results in this directory.
