# F-14 disposable benchmark smoke — 9 December 2026

- Source checkout: d6fea37793a309086d1ae22011063e85bbb790c0; git status --short was empty before the run.
- Command from repository root: python evidence/sprint-3/F-14/run-benchmark-disposable.py.
- Local PostgreSQL: 16.15, started as a fresh temporary loopback cluster on port 5547 with a dedicated classpulse_test database; the wrapper stopped the cluster and deleted its temporary directory.
- Prisma generation, migrations, server build and benchmark all completed. The production-mode HTTP measurement used 500 synthetic respondents, 20 questions, 10,000 answers, 5 warmups and 20 measured requests.
- Observed p95: 195.5155 ms, below the 500 ms contract threshold. Access probes returned 401, 403, 404 and 200; denial bodies were checked for 401/403/404.
- The database started empty and the final user, course, survey, response and answer counts were all zero. The wrapper exited 0. Raw samples, hardware and source commit are in benchmark-disposable-smoke-d6fea37.json.
- This validates launcher execution at the branch head. Final release-SHA measurement and independent UAT remain separate release checks.
Future launcher runs create commit- and time-stamped JSON with a random suffix using exclusive file creation, leaving both saved results intact.
