import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { createApp } from "../../src/app";
import { getPrisma } from "../../src/prisma";
import { loginAs, type TestAgent } from "../helpers/auth";
import { makeSurvey, resetDb, seedFixture, type Fixture, type SurveyWithQuestions } from "../helpers/fixture";

const app = createApp();
const prisma = getPrisma();
let fixture: Fixture;

beforeEach(async () => {
  await resetDb();
  fixture = await seedFixture();
});

async function anonymousSurvey() {
  const survey = await makeSurvey({
    course: fixture.cpe334,
    owner: fixture.owner1,
    questions: [
      { prompt: "Rate the pace", type: "RATING", required: true },
      { prompt: "Additional feedback", type: "TEXT", required: false }
    ]
  });
  await prisma.survey.update({ where: { id: survey.id }, data: { mode: "ANONYMOUS" } });
  return survey;
}

function answersFor(survey: SurveyWithQuestions) {
  return { answers: [
    { questionId: survey.questions[0].id, ratingValue: 4 },
    { questionId: survey.questions[1].id, textValue: "Synthetic feedback for this test" }
  ] };
}

function submit(respondent: TestAgent, survey: SurveyWithQuestions) {
  return respondent.post(`/api/surveys/${survey.id}/responses`).send(answersFor(survey));
}

async function eligibleRespondents() {
  const extraUsers = await Promise.all([1, 2, 3].map(index => prisma.user.create({
    data: {
      email: `f11-fixture-${index}@classpulse.test`,
      fullName: `F-11 fixture ${index}`,
      role: "RESPONDENT",
      passwordHash: fixture.student1.passwordHash,
      enrollments: { create: { courseId: fixture.cpe334.id } }
    }
  })));
  return [fixture.student1, fixture.student2, ...extraUsers];
}

async function anonymousCounts(surveyId: number) {
  const [counts] = await prisma.$queryRaw<Array<{ participation: number; batches: number }>>`
    SELECT
      (SELECT count(*)::int FROM "AnonymousParticipation" WHERE "surveyId" = ${surveyId}) AS participation,
      (SELECT count(*)::int FROM "AnonymousAnswerBatch" WHERE "surveyId" = ${surveyId}) AS batches
  `;
  return counts;
}

test("TEST-220 creates each supported mode and rejects an unsupported mode", async () => {
  const owner = await loginAs(app, fixture.owner1.email);
  const path = "/api/owner/surveys";
  const body = {
    courseId: fixture.cpe334.id,
    title: "Survey mode check",
    questions: [{ prompt: "Rate this class", type: "RATING" }]
  };

  const legacy = await owner.post(path).send(body);
  expect(legacy.status).toBe(201);
  expect(legacy.body.survey.mode).toBe("IDENTIFIED");

  const anonymous = await owner.post(path).send({ ...body, title: "Anonymous mode check", mode: "ANONYMOUS" });
  expect(anonymous.status).toBe(201);
  expect(anonymous.body.survey.mode).toBe("ANONYMOUS");
  const stored = await prisma.survey.findUniqueOrThrow({ where: { id: anonymous.body.survey.id } });
  expect(stored.mode).toBe("ANONYMOUS");

  const rejected = await owner.post(path).send({ ...body, title: "Invalid mode check", mode: "HIDDEN" });
  expect(rejected.status).toBe(400);
  expect(rejected.body.error.code).toBe("VALIDATION_ERROR");
  expect(rejected.body.error.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: "mode" })]));
  expect(await prisma.survey.count()).toBe(2);

  const surveyPath = `${path}/${anonymous.body.survey.id}`;
  const mutation = () => owner.put(`${surveyPath}/questions`).send({
    mode: "IDENTIFIED",
    questions: body.questions
  });
  expect((await mutation()).status).toBe(400);
  expect((await owner.post(`${surveyPath}/publish`).send({ mode: "IDENTIFIED" })).status).toBe(400);
  expect((await owner.post(`${surveyPath}/publish`)).status).toBe(200);
  expect((await mutation()).status).toBe(400);
  expect((await owner.post(`${surveyPath}/close`).send({ mode: "IDENTIFIED" })).status).toBe(400);
  const closed = await owner.post(`${surveyPath}/close`);
  expect(closed.status).toBe(200);
  expect((await owner.post(`${surveyPath}/reopen`).send({
    expectedVersion: closed.body.survey.statusVersion,
    reason: "Verify anonymous mode through reopen",
    mode: "IDENTIFIED"
  })).status).toBe(400);
  const reopened = await owner.post(`${surveyPath}/reopen`).send({
    expectedVersion: closed.body.survey.statusVersion,
    reason: "Verify anonymous mode through reopen"
  });
  expect(reopened.status).toBe(200);
  expect(reopened.body.survey.mode).toBe("ANONYMOUS");
  expect((await mutation()).status).toBe(400);
});

test("TEST-222 anonymous response writes separate stores and exposes no answer reference", async () => {
  const survey = await anonymousSurvey();
  const student = await loginAs(app, fixture.student1.email);
  const response = await submit(student, survey);
  expect(response.status).toBe(201);
  expect(response.body).toEqual({ response: { mode: "ANONYMOUS", surveyId: survey.id, submitted: true } });
  expect(await prisma.response.count({ where: { surveyId: survey.id } })).toBe(0);

  const participations = await prisma.$queryRaw<Array<{ row: object }>>`
    SELECT to_jsonb(p) AS row FROM "AnonymousParticipation" p WHERE "surveyId" = ${survey.id}
  `;
  expect(participations).toEqual([{ row: { surveyId: survey.id, respondentId: fixture.student1.id } }]);
  const batches = await prisma.$queryRaw<Array<{ row: object }>>`
    SELECT to_jsonb(b) AS row FROM "AnonymousAnswerBatch" b WHERE "surveyId" = ${survey.id}
  `;
  expect(batches).toEqual([{ row: { id: expect.stringMatching(/^[0-9a-f-]{36}$/i), surveyId: survey.id } }]);
});

test("TEST-223 concurrent duplicate anonymous submissions retain one complete pair", async () => {
  const survey = await anonymousSurvey();
  const student = await loginAs(app, fixture.student1.email);
  const outcomes = await Promise.all([submit(student, survey), submit(student, survey)]);
  expect(outcomes.map(item => item.status).sort()).toEqual([201, 409]);
  expect(outcomes.find(item => item.status === 409)?.body.error.code).toBe("ALREADY_RESPONDED");
  expect(await anonymousCounts(survey.id)).toEqual({ participation: 1, batches: 1 });
  expect(await prisma.response.count({ where: { surveyId: survey.id } })).toBe(0);
});

test("TEST-223 a failed anonymous batch insert rolls back participation", async () => {
  const survey = await anonymousSurvey();
  const student = await loginAs(app, fixture.student1.email);
  const [db] = await prisma.$queryRaw<Array<{ name: string }>>`SELECT current_database() AS name`;
  expect(db.name).toBe("classpulse_test");
  expect(await anonymousCounts(survey.id)).toEqual({ participation: 0, batches: 0 });
  await prisma.$executeRaw`
    CREATE FUNCTION "f11_reject_batch"() RETURNS trigger LANGUAGE plpgsql
    AS $$ BEGIN RAISE EXCEPTION 'Synthetic anonymous batch write failure'; END; $$
  `;
  try {
    await prisma.$executeRaw`
      CREATE TRIGGER "f11_reject_batch" BEFORE INSERT ON "AnonymousAnswerBatch"
      FOR EACH ROW EXECUTE FUNCTION "f11_reject_batch"()
    `;
    const failed = await submit(student, survey);
    expect(failed.status).toBe(500);
    expect(failed.body).toEqual({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
    expect(await anonymousCounts(survey.id)).toEqual({ participation: 0, batches: 0 });
  } finally {
    await prisma.$executeRaw`DROP TRIGGER IF EXISTS "f11_reject_batch" ON "AnonymousAnswerBatch"`;
    await prisma.$executeRaw`DROP FUNCTION "f11_reject_batch"()`;
  }
  expect((await submit(student, survey)).status).toBe(201);
  expect(await anonymousCounts(survey.id)).toEqual({ participation: 1, batches: 1 });
});

test("TEST-224 anonymous submission keeps role, enrollment, section, lifecycle and type guards", async () => {
  const survey = await anonymousSurvey();
  const path = `/api/surveys/${survey.id}/responses`;
  const owner = await loginAs(app, fixture.owner1.email);
  const student = await loginAs(app, fixture.student1.email);
  const outsider = await loginAs(app, fixture.student3.email);
  expect((await request(app).post(path).send(answersFor(survey))).status).toBe(401);
  expect((await submit(owner, survey)).status).toBe(403);
  const unenrolled = await submit(outsider, survey);
  expect([unenrolled.status, unenrolled.body.error.code]).toEqual([403, "NOT_ELIGIBLE"]);
  const section = await prisma.courseSection.create({
    data: { courseId: survey.courseId, code: "F11", label: "Anonymous test section" }
  });
  await prisma.surveySection.create({
    data: { surveyId: survey.id, courseId: survey.courseId, sectionId: section.id }
  });
  const wrongSection = await submit(student, survey);
  expect([wrongSection.status, wrongSection.body.error.code]).toEqual([403, "NOT_ELIGIBLE"]);
  await prisma.$executeRaw`
    UPDATE "Enrollment" SET "sectionId" = ${section.id}
    WHERE "courseId" = ${survey.courseId} AND "userId" = ${fixture.student1.id}
  `;
  const invalid = await student.post(path).send({ answers: [{ questionId: survey.questions[0].id, textValue: "Wrong type" }] });
  expect([invalid.status, invalid.body.error.code]).toEqual([400, "VALIDATION_ERROR"]);
  await prisma.survey.update({
    where: { id: survey.id }, data: { closesAt: new Date(Date.now() - 60_000) }
  });
  const expired = await submit(student, survey);
  expect([expired.status, expired.body.error.code]).toEqual([409, "SURVEY_NOT_OPEN"]);
  const ownerPath = `/api/owner/surveys/${survey.id}`;
  const closed = await owner.post(`${ownerPath}/close`);
  expect(closed.status).toBe(200);
  expect((await submit(student, survey)).status).toBe(409);
  const schedule = await owner.put(`${ownerPath}/schedule`).send({
    expectedUpdatedAt: closed.body.survey.updatedAt, closesAt: null
  });
  expect(schedule.status).toBe(200);
  expect((await owner.post(`${ownerPath}/reopen`).send({
    expectedVersion: closed.body.survey.statusVersion, reason: "Resume the anonymous survey"
  })).status).toBe(200);
  expect(await anonymousCounts(survey.id)).toEqual({ participation: 0, batches: 0 });
  expect((await submit(student, survey)).status).toBe(201);
  expect(await anonymousCounts(survey.id)).toEqual({ participation: 1, batches: 1 });
});

test("TEST-225 owner sees no metrics through four anonymous submissions and safe aggregates at five", async () => {
  const survey = await anonymousSurvey();
  const owner = await loginAs(app, fixture.owner1.email);
  const foreign = await loginAs(app, fixture.owner2.email);
  const path = `/api/owner/surveys/${survey.id}/summary`;
  const zero = await owner.get(path);
  expect(zero.status).toBe(200);
  expect(zero.body.summary).toEqual({
    surveyId: survey.id, status: survey.status, mode: "ANONYMOUS", suppressed: true
  });
  const ownerList = await owner.get("/api/owner/surveys");
  expect(ownerList.status).toBe(200);
  const anonymousRow = ownerList.body.surveys.find((row: { id: number }) => row.id === survey.id);
  expect(anonymousRow.mode).toBe("ANONYMOUS");
  expect(anonymousRow).not.toHaveProperty("responseCount");
  const users = await eligibleRespondents();
  for (const user of users.slice(0, 4)) {
    expect((await submit(await loginAs(app, user.email), survey)).status).toBe(201);
  }
  expect((await owner.get(path)).body).toEqual(zero.body);
  expect((await submit(await loginAs(app, users[4].email), survey)).status).toBe(201);
  const five = await owner.get(path);
  expect(five.status).toBe(200);
  expect(five.body.summary).toEqual({
    surveyId: survey.id, mode: "ANONYMOUS", status: survey.status, suppressed: false, responseCount: 5,
    questions: [
      { questionId: survey.questions[0].id, prompt: survey.questions[0].prompt, type: "RATING",
        rating: { average: 4, distribution: { "1": 0, "2": 0, "3": 0, "4": 5, "5": 0 } } },
      { questionId: survey.questions[1].id, prompt: survey.questions[1].prompt, type: "TEXT",
        text: { answeredCount: 5 } }
    ]
  });
  expect((await foreign.get(path)).status).toBe(404);
});

test("TEST-226 only the participant sees their anonymous marker without answer details", async () => {
  const survey = await anonymousSurvey();
  const student = await loginAs(app, fixture.student1.email);
  const other = await loginAs(app, fixture.student2.email);
  const identified = await makeSurvey({ course: fixture.cpe334, owner: fixture.owner1,
    questions: [{ prompt: "Identified rating", type: "RATING", required: true }] });
  const saved = await student.post(`/api/surveys/${identified.id}/responses`).send({
    answers: [{ questionId: identified.questions[0].id, ratingValue: 3 }]
  });
  expect(saved.status).toBe(201);
  expect((await submit(student, survey)).status).toBe(201);
  const history = await student.get("/api/responses/mine");
  expect(history.status).toBe(200);
  expect(history.body.responses).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: saved.body.response.id, surveyId: identified.id, submittedAt: expect.any(String) }),
    { mode: "ANONYMOUS", surveyId: survey.id, submitted: true, surveyTitle: survey.title,
      surveyStatus: survey.status, courseCode: fixture.cpe334.code, courseTitle: fixture.cpe334.title }
  ]));
  expect(history.body.responses).toHaveLength(2);
  const first = await student.get("/api/responses/mine?limit=1");
  expect(first.body.responses).toEqual([expect.objectContaining({ id: saved.body.response.id })]);
  expect(first.body.nextCursor).toEqual(expect.any(String));
  const next = await student.get("/api/responses/mine").query({ limit: 1, cursor: first.body.nextCursor });
  expect(next.status).toBe(200);
  expect(next.body.responses).toEqual([expect.objectContaining({ mode: "ANONYMOUS", surveyId: survey.id, submitted: true })]);
  expect(next.body.nextCursor).toBeNull();
  expect((await other.get("/api/responses/mine")).body.responses).toEqual([]);
  expect((await other.get(`/api/responses/${saved.body.response.id}`)).status).toBe(404);
});

test("TEST-227 anonymous CSV is suppressed below the threshold and analysis remains unavailable", async () => {
  const survey = await anonymousSurvey();
  const owner = await loginAs(app, fixture.owner1.email);
  const path = `/api/owner/surveys/${survey.id}`;
  const users = await eligibleRespondents();
  for (const user of users) {
    expect((await submit(await loginAs(app, user.email), survey)).status).toBe(201);
    if (user.id !== users[3].id && user.id !== users[4].id) continue;
    const csv = await owner.get(`${path}/export.csv`);
    if (user.id === users[3].id) {
      expect(csv.status).toBe(409);
      expect(csv.body.error.code).toBe("ANONYMOUS_THRESHOLD_NOT_MET");
      expect(csv.headers["content-type"]).not.toContain("text/csv");
    }
    const analysis = await owner.get(`${path}/analysis?sectionId=1`);
    expect(analysis.status).toBeGreaterThanOrEqual(400);
    expect(analysis.body).not.toHaveProperty("summary");
    const filter = await owner.get(`${path}/summary?sectionId=1`);
    expect(filter.status).toBeGreaterThanOrEqual(400);
    expect(filter.body).not.toHaveProperty("summary");
  }
});

test("TEST-228 identified survey and saved answers retain their existing projection", async () => {
  const survey = await makeSurvey({ course: fixture.cpe334, owner: fixture.owner1,
    questions: [{ prompt: "Existing identified rating", type: "RATING", required: true }] });
  const student = await loginAs(app, fixture.student1.email);
  const detail = await student.get(`/api/surveys/${survey.id}`);
  expect(detail.status).toBe(200);
  expect(detail.body.survey.mode).toBe("IDENTIFIED");
  const saved = await student.post(`/api/surveys/${survey.id}/responses`).send({
    answers: [{ questionId: survey.questions[0].id, ratingValue: 3 }]
  });
  expect(saved.status).toBe(201);
  expect(saved.body).toEqual({ response: {
    id: expect.any(Number), surveyId: survey.id, submittedAt: expect.any(String)
  } });
  const result = await student.get(`/api/responses/${saved.body.response.id}`);
  expect(result.status).toBe(200);
  expect(result.body.response.answers).toEqual([{ questionId: survey.questions[0].id,
    prompt: survey.questions[0].prompt, type: "RATING", ratingValue: 3 }]);
});

test("TEST-227/243 anonymous CSV exposes only existing F-11 aggregates at five", async () => {
  const survey = await makeSurvey({
    course: fixture.cpe334, owner: fixture.owner1, questions: [
      { prompt: "Pace", type: "RATING" },
      { prompt: "Best", type: "SINGLE_CHOICE", options: ["Practice", "Lecture"] },
      { prompt: "Formats", type: "MULTI_CHOICE", options: ["Video", "Reading", "Workshop"] },
      { prompt: "Feedback", type: "TEXT", required: false }
    ]
  });
  await prisma.survey.update({ where: { id: survey.id }, data: { mode: "ANONYMOUS" } });
  const [rating, best, formats, feedback] = survey.questions;
  const owner = await loginAs(app, fixture.owner1.email);
  const path = "/api/owner/surveys/" + survey.id;
  const users = await eligibleRespondents();

  for (const [index, user] of users.entries()) {
    const respondent = await loginAs(app, user.email);
    const answers = [
      { questionId: rating.id, ratingValue: index + 1 },
      { questionId: best.id, optionId: best.options[0].id },
      { questionId: formats.id, optionIds: index % 2 === 0
        ? [formats.options[2].id, formats.options[0].id] : [formats.options[1].id] },
      ...(index === 4 ? [] : [{ questionId: feedback.id, textValue: "PRIVATE MARKER " + index }])
    ];
    expect((await respondent.post("/api/surveys/" + survey.id + "/responses").send({ answers })).status).toBe(201);
    const analysis = await owner.get(path + "/analysis?sectionId=1");
    expect(analysis.status).toBeGreaterThanOrEqual(400);
    expect(analysis.body).not.toHaveProperty("summary");
    const filter = await owner.get(path + "/summary?sectionId=1");
    expect(filter.status).toBeGreaterThanOrEqual(400);
    expect(filter.body).not.toHaveProperty("summary");
  }

  const countsBefore = await anonymousCounts(survey.id);
  const summaryBefore = await owner.get(path + "/summary");
  const csv = await owner.get(path + "/export.csv");
  expect(csv.status).toBe(200);
  expect(csv.headers["cache-control"]).toBe("private, no-store");
  expect(csv.headers["content-type"]).toMatch(/^text\/csv/);
  expect(csv.text).toBe([
    "question_position,question_text,question_type,metric,bucket_position,bucket_label,value",
    "1,Pace,RATING,rating_average,,,3",
    ...[1, 2, 3, 4, 5].map(bucket => "1,Pace,RATING,rating_count," + bucket + ",,1"),
    "2,Best,SINGLE_CHOICE,option_count,1,Practice,5",
    "2,Best,SINGLE_CHOICE,option_count,2,Lecture,0",
    "3,Formats,MULTI_CHOICE,answered_count,,,5",
    "3,Formats,MULTI_CHOICE,option_count,1,Video,3",
    "3,Formats,MULTI_CHOICE,option_count,2,Reading,2",
    "3,Formats,MULTI_CHOICE,option_count,3,Workshop,3",
    "4,Feedback,TEXT,answered_count,,,4",
    ""
  ].join("\r\n"));
  expect(summaryBefore.body.summary.questions.map((question: { type: string; text?: { answeredCount: number } }) =>
    question.type === "TEXT" ? question.text!.answeredCount : question.type)).toEqual(["RATING", "SINGLE_CHOICE", "MULTI_CHOICE", 4]);
  expect((await owner.get(path + "/summary")).body).toEqual(summaryBefore.body);
  expect(await anonymousCounts(survey.id)).toEqual(countsBefore);
  const foreign = await loginAs(app, fixture.owner2.email);
  expect((await foreign.get(path + "/export.csv")).status).toBe(404);
});
