"""TEST-191 migration preservation rehearsal for F-08 (20261128120000_scheduled_closing).

Applies the four earlier committed migrations to an empty disposable database, inserts synthetic
old-schema rows, snapshots every table, applies the F-08 migration, then compares the snapshots.
Usage: python -I test191.py <repo-root> <evidence-json-path>
"""
import json
import subprocess
import sys
from pathlib import Path

PSQL = r"C:\Program Files\PostgreSQL\18\bin\psql.exe"
BASE = ["-h", "127.0.0.1", "-p", "56452", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q"]
DB = "classpulse_f08_migration"
repo = Path(sys.argv[1])
out = Path(sys.argv[2])
migrations = repo / "server" / "prisma" / "migrations"
EARLIER = ["20261106133049_sprint1_init", "20261125110000_survey_lifecycle_audit",
           "20261128013000_f07_question_types", "20261128030000_f07_text_and_multi_answers"]
F08 = "20261128120000_scheduled_closing"
TABLES = ["User", "Course", "Enrollment", "Survey", "Question", "QuestionOption", "Response", "Answer",
          "AnswerSelectedOption", "SurveyLifecycleEvent"]
log = []

def psql(sql=None, file=None, db=DB):
    args = [PSQL, *BASE, "-d", db, "-t", "-A"]
    args += ["-f", str(file)] if file else ["-c", sql]
    result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
    shown = f"-f {file.relative_to(repo).as_posix()}" if file else f"-c {sql.splitlines()[0][:90]}"
    log.append({"command": f"psql -d {db} {shown}", "exit": result.returncode})
    if result.returncode:
        raise SystemExit(result.stderr)
    return result.stdout.strip()

def snapshot():
    return {table: json.loads(psql(f'SELECT coalesce(json_agg(t ORDER BY t::text), \'[]\') FROM "{table}" t') or "[]")
            for table in TABLES}

psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
for name in EARLIER:
    psql(file=migrations / name / "migration.sql")

psql("""
INSERT INTO "User" ("email","fullName","passwordHash","role") VALUES
 ('owner.f08@classpulse.test','Synthetic Owner','synthetic-hash','OWNER'),
 ('student.a@classpulse.test','Synthetic Student A','synthetic-hash','RESPONDENT'),
 ('student.b@classpulse.test','Synthetic Student B','synthetic-hash','RESPONDENT');
INSERT INTO "Course" ("code","title","ownerId") VALUES ('MIG101','Migration rehearsal course',1);
INSERT INTO "Enrollment" ("courseId","userId") VALUES (1,2),(1,3);
INSERT INTO "Survey" ("courseId","ownerId","title","status","publishedAt","closedAt","updatedAt","statusVersion") VALUES
 (1,1,'Old draft','DRAFT',NULL,NULL,'2026-11-20 01:00:00',0),
 (1,1,'Old published','PUBLISHED','2026-11-20 02:00:00',NULL,'2026-11-20 02:00:00',1),
 (1,1,'Old closed','CLOSED','2026-11-20 03:00:00','2026-11-21 03:00:00','2026-11-21 03:00:00',2);
INSERT INTO "Question" ("surveyId","position","prompt","type","required") VALUES
 (2,1,'Pace','RATING',true),(2,2,'Recommend?','SINGLE_CHOICE',true),(3,1,'Pace','RATING',true);
INSERT INTO "QuestionOption" ("questionId","position","label") VALUES (2,1,'Yes'),(2,2,'No');
INSERT INTO "Response" ("surveyId","respondentId","submittedAt") VALUES
 (2,2,'2026-11-20 04:00:00'),(2,3,'2026-11-20 05:00:00'),(3,2,'2026-11-21 01:00:00');
INSERT INTO "Answer" ("responseId","questionId","rating_value","optionId") VALUES
 (1,1,4,NULL),(1,2,NULL,1),(2,1,2,NULL),(2,2,NULL,2),(3,3,5,NULL);
INSERT INTO "SurveyLifecycleEvent" ("surveyId","actorId","action","fromStatus","toStatus","version","occurredAt") VALUES
 (3,1,'CLOSE','PUBLISHED','CLOSED',2,'2026-11-21 03:00:00');
""")
before = snapshot()
psql(file=migrations / F08 / "migration.sql")
after = snapshot()

survey_before = before.pop("Survey")
survey_after = after.pop("Survey")
other_tables_identical = before == after
surveys_identical_except_new_column = [{k: v for k, v in row.items() if k != "closesAt"} for row in survey_after] == survey_before
all_null = all(row["closesAt"] is None for row in survey_after)
column = psql("""SELECT data_type || ' nullable=' || is_nullable FROM information_schema.columns
                 WHERE table_name='Survey' AND column_name='closesAt'""")
result = {
    "test": "TEST-191", "feature": "F-08", "ac": "AC-188", "migration": F08,
    "rows_before": {t: len(v) for t, v in {**before, "Survey": survey_before}.items()},
    "survey_rows": len(survey_after),
    "closesAt_column": column,
    "checks": {
        "other_tables_identical": other_tables_identical,
        "survey_rows_identical_except_new_column": surveys_identical_except_new_column,
        "closesAt_null_on_all_old_rows": all_null,
    },
    "passed": other_tables_identical and surveys_identical_except_new_column and all_null,
    "commands": log,
}
psql(f"DROP DATABASE {DB}", db="postgres")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
print(json.dumps({k: result[k] for k in ("rows_before", "closesAt_column", "checks", "passed")}, indent=2))
