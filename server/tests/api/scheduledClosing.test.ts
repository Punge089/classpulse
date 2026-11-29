import { setTimeout as delay } from "node:timers/promises";
import request from "supertest";
import { expect, test, vi } from "vitest";
import { createApp } from "../../src/app";
import { getPrisma } from "../../src/prisma";
import { loginAs } from "../helpers/auth";
import { makeSurvey, resetDb, seedFixture } from "../helpers/fixture";

test("TEST-180 saves and persists a canonical closing deadline on an owned draft", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const draft = await makeSurvey({
    owner: fixture.owner1,
    course: fixture.cpe334,
    status: "DRAFT"
  });
  const owner = await loginAs(createApp(), fixture.owner1.email);
  const prisma = getPrisma();
  const original = await prisma.survey.findUniqueOrThrow({ where: { id: draft.id } });
  const closesAt = "2030-11-28T12:00:00.000Z";

  const response = await owner.put(`/api/owner/surveys/${draft.id}/schedule`).send({
    closesAt,
    expectedUpdatedAt: original.updatedAt.toISOString()
  });

  expect(response.status).toBe(200);
  expect(response.body.survey).toMatchObject({ id: draft.id, status: "DRAFT", closesAt });
  const stored = await prisma.survey.findUniqueOrThrow({ where: { id: draft.id } });
  expect(stored).toMatchObject({ status: "DRAFT", closesAt: new Date(closesAt) });
});

test("TEST-181 an owned draft accepts only one of two updates using the same schedule token", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  const prisma = getPrisma();
  const before = await prisma.survey.findUniqueOrThrow({ where: { id: draft.id } });
  const path = `/api/owner/surveys/${draft.id}/schedule`;
  const [first, second] = await Promise.all([
    loginAs(createApp(), fixture.owner1.email), loginAs(createApp(), fixture.owner1.email)
  ]);
  const expectedUpdatedAt = before.updatedAt.toISOString();
  const deadlines = ["2030-11-28T12:00:00.000Z", "2030-11-29T12:00:00.000Z"];
  const responses = await Promise.all([
    first.put(path).send({ expectedUpdatedAt, closesAt: deadlines[0] }),
    second.put(path).send({ expectedUpdatedAt, closesAt: deadlines[1] })
  ]);
  expect(responses.map(response => response.status).sort()).toEqual([200, 409]);
  const winner = responses.findIndex(response => response.status === 200);
  expect(responses[1 - winner].body.error.code).toBe("STALE_SURVEY");
  expect(responses[winner].body.survey.closesAt).toBe(deadlines[winner]);

  const after = await prisma.survey.findUniqueOrThrow({
    where: { id: draft.id },
    include: { questions: { orderBy: { position: "asc" } } }
  });
  expect(after).toMatchObject({
    id: before.id, status: before.status, statusVersion: before.statusVersion,
    closesAt: new Date(deadlines[winner])
  });
  expect(after.updatedAt.getTime()).toBeGreaterThan(before.updatedAt.getTime());
  expect(after.questions.map(question => question.id)).toEqual(draft.questions.map(question => question.id));
  expect(await prisma.surveyLifecycleEvent.count({ where: { surveyId: draft.id } })).toBe(0);
});

test("TEST-182 rejects a rollover closing date for an owned draft without changing rows", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  const owner = await loginAs(createApp(), fixture.owner1.email);
  const prisma = getPrisma();
  const before = await prisma.survey.findUniqueOrThrow({ where: { id: draft.id } });
  const response = await owner.put(`/api/owner/surveys/${draft.id}/schedule`).send({
    closesAt: "2030-02-30T12:00:00.000Z",
    expectedUpdatedAt: before.updatedAt.toISOString()
  });
  expect(response.status).toBe(400);
  expect(response.body.error).toMatchObject({
    code: "VALIDATION_ERROR",
    details: expect.arrayContaining([expect.objectContaining({ field: "closesAt" })])
  });
  expect(await prisma.survey.findUniqueOrThrow({ where: { id: draft.id } })).toEqual(before);
});

test("TEST-186 enforces the exact cutoff and retains saved history and summary", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const deadline = Date.now() + 30_000;
  const survey = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  await db.survey.update({ where: { id: survey.id }, data: { closesAt: new Date(deadline) } });
  const first = await loginAs(app, fixture.student1.email);
  const late = await loginAs(app, fixture.student2.email);
  const owner = await loginAs(app, fixture.owner1.email);
  const path = `/api/surveys/${survey.id}`;
  const [rating, choice] = survey.questions;
  const body = { answers: [
    { questionId: rating.id, ratingValue: 4 },
    { questionId: choice.id, optionId: choice.options[0].id }
  ] };

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(deadline - 1);
    expect((await first.get(path)).status).toBe(200);
    const saved = await first.post(`${path}/responses`).send(body);
    expect(saved.status).toBe(201);

    for (const now of [deadline, deadline + 1]) {
      vi.setSystemTime(now);
      const rejected = await late.post(`${path}/responses`).send(body);
      expect([rejected.status, rejected.body.error.code]).toEqual([409, "SURVEY_NOT_OPEN"]);
      expect((await late.get(path)).status).toBe(404);
    }
    const available = await late.get("/api/surveys");
    expect(available.status).toBe(200);
    expect(available.body.surveys).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: survey.id })]));

    const history = await first.get(`/api/responses/${saved.body.response.id}`);
    expect(history.status).toBe(200);
    const summary = await owner.get(`/api/owner/surveys/${survey.id}/summary`);
    expect(summary.status).toBe(200);
    expect(summary.body.summary.responseCount).toBe(1);
    expect(await db.response.count({ where: { surveyId: survey.id } })).toBe(1);
    expect(await db.answer.count({ where: { response: { surveyId: survey.id } } })).toBe(2);
  } finally {
    vi.useRealTimers();
  }
});

test("TEST-188 checks the deadline after a blocked respondent acquires the survey lock", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const db = getPrisma();
  const app = createApp();
  const deadline = Date.now() + 30_000;
  const survey = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  await db.survey.update({ where: { id: survey.id }, data: { closesAt: new Date(deadline) } });
  const student = await loginAs(app, fixture.student1.email);
  const [rating, choice] = survey.questions;

  let lockAcquired!: () => void;
  let releaseLock!: () => void;
  const locked = new Promise<void>(resolve => { lockAcquired = resolve; });
  const release = new Promise<void>(resolve => { releaseLock = resolve; });
  const holder = db.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "Survey" WHERE "id" = ${survey.id} FOR UPDATE`;
    lockAcquired();
    await release;
  }, { timeout: 8_000 });
  await Promise.race([locked, holder]);

  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(deadline - 1);
  const submitted = Promise.all([holder, student.post(`/api/surveys/${survey.id}/responses`).send({ answers: [
    { questionId: rating.id, ratingValue: 4 },
    { questionId: choice.id, optionId: choice.options[0].id }
  ] })]);
  void submitted.catch(() => undefined);
  try {
    try {
      let observed = false;
      for (let attempt = 0; attempt < 100 && !observed; attempt++) {
        const [block] = await db.$queryRaw<{ waiting: boolean }[]>`
          SELECT EXISTS (
            SELECT 1 FROM pg_stat_activity
            WHERE wait_event_type = 'Lock' AND query LIKE '%FROM "Survey"%FOR UPDATE%'
          ) AS waiting
        `;
        observed = block.waiting;
        if (!observed) await delay(15);
      }
      expect(observed).toBe(true);
      vi.setSystemTime(deadline);
    } finally {
      releaseLock();
    }
    const [, response] = await submitted;
    expect([response.status, response.body.error.code]).toEqual([409, "SURVEY_NOT_OPEN"]);
    expect(await db.response.count({ where: { surveyId: survey.id } })).toBe(0);
  } finally {
    vi.useRealTimers();
  }
}, 12_000);

test("TEST-184/195 rejects expired publication and reopening after existing lifecycle validation", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const deadline = new Date(Date.now() + 30_000);
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  const closed = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "CLOSED" });
  const [draftBefore, closedBefore] = await Promise.all([
    db.survey.update({ where: { id: draft.id }, data: { closesAt: deadline } }),
    db.survey.update({ where: { id: closed.id }, data: { closesAt: deadline } })
  ]);
  const owner = await loginAs(app, fixture.owner1.email);
  const publish = `/api/owner/surveys/${draft.id}/publish`;
  const reopen = `/api/owner/surveys/${closed.id}/reopen`;
  const reason = "Allow a second collection period";

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(deadline);
    const expiredDraft = await owner.post(publish);
    expect([expiredDraft.status, expiredDraft.body.error.code]).toEqual([409, "CLOSING_TIME_PASSED"]);
    const badReason = await owner.post(reopen).send({ reason: "short", expectedVersion: closedBefore.statusVersion });
    expect([badReason.status, badReason.body.error.code]).toEqual([400, "VALIDATION_ERROR"]);
    expect(badReason.body.error.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: "reason" })]));
    const stale = await owner.post(reopen).send({ reason, expectedVersion: closedBefore.statusVersion + 1 });
    expect([stale.status, stale.body.error.code]).toEqual([409, "STALE_SURVEY"]);
    const expiredReopen = await owner.post(reopen).send({ reason, expectedVersion: closedBefore.statusVersion });
    expect([expiredReopen.status, expiredReopen.body.error.code]).toEqual([409, "CLOSING_TIME_PASSED"]);
    expect(await db.survey.findUniqueOrThrow({ where: { id: draft.id } })).toEqual(draftBefore);
    expect(await db.survey.findUniqueOrThrow({ where: { id: closed.id } })).toEqual(closedBefore);
    expect(await db.surveyLifecycleEvent.count({ where: { surveyId: { in: [draft.id, closed.id] } } })).toBe(0);

    vi.setSystemTime(deadline.getTime() - 1);
    expect((await owner.post(publish)).status).toBe(200);
    expect((await owner.post(reopen).send({ reason, expectedVersion: closedBefore.statusVersion })).status).toBe(200);
    expect(await db.surveyLifecycleEvent.count({ where: { surveyId: { in: [draft.id, closed.id] } } })).toBe(2);
  } finally {
    vi.useRealTimers();
  }
});

// D2 verification additions (#153). They check already reviewed F-08 behavior on the unchanged implementation.

const ratingBody = (survey: { questions: { id: number; options: { id: number }[] }[] }, value = 4) => ({ answers: [
  { questionId: survey.questions[0].id, ratingValue: value },
  { questionId: survey.questions[1].id, optionId: survey.questions[1].options[0].id }
] });

/** Wait until `count` sessions of this test database are blocked on a lock. */
async function waitForLockWaiters(count: number): Promise<void> {
  const db = getPrisma();
  for (let attempt = 0; attempt < 200; attempt++) {
    const [row] = await db.$queryRaw<{ waiting: number }[]>`
      SELECT count(*)::int AS waiting FROM pg_stat_activity
      WHERE datname = current_database() AND wait_event_type = 'Lock'`;
    if (row.waiting >= count) return;
    await delay(15);
  }
  throw new Error(`Expected ${count} blocked sessions`);
}

/** Hold the survey row lock in a separate transaction until `release()` is called. */
async function holdSurveyLock(surveyId: number) {
  const db = getPrisma();
  let acquired!: () => void;
  let release!: () => void;
  const locked = new Promise<void>(resolve => { acquired = resolve; });
  const released = new Promise<void>(resolve => { release = resolve; });
  const holder = db.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "Survey" WHERE "id" = ${surveyId} FOR UPDATE`;
    acquired();
    await released;
  }, { timeout: 10_000 });
  await Promise.race([locked, holder]);
  return { release, holder };
}

test("TEST-183 schedule changes enforce 401/403/404 before body validation and 409 on PUBLISHED, changing nothing", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  const published = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  const snapshot = () => db.survey.findMany({ where: { id: { in: [draft.id, published.id] } }, orderBy: { id: "asc" } });
  const before = await snapshot();
  const valid = { closesAt: "2030-11-28T12:00:00.000Z", expectedUpdatedAt: before[0].updatedAt.toISOString() };
  const invalid = { closesAt: "not-a-date", expectedUpdatedAt: "invalid", extra: true };
  const path = (id: number | string) => `/api/owner/surveys/${id}/schedule`;
  const student = await loginAs(app, fixture.student1.email);
  const otherOwner = await loginAs(app, fixture.owner2.email);
  const owner = await loginAs(app, fixture.owner1.email);

  const anonymous = await request(app).put(path(draft.id)).send(valid);
  expect([anonymous.status, anonymous.body.error.code]).toEqual([401, "UNAUTHENTICATED"]);
  const wrongRole = await student.put(path(draft.id)).send(valid);
  expect([wrongRole.status, wrongRole.body.error.code]).toEqual([403, "FORBIDDEN"]);
  const foreign = await otherOwner.put(path(draft.id)).send(valid);
  const foreignInvalid = await otherOwner.put(path(draft.id)).send(invalid);
  const missing = await owner.put(path(2147483647)).send(valid);
  const malformed = await owner.put(path("abc")).send(valid);
  expect([foreign.status, foreignInvalid.status, missing.status, malformed.status]).toEqual([404, 404, 404, 404]);
  expect(foreignInvalid.body).toEqual(foreign.body);
  expect(missing.body.error.code).toBe("NOT_FOUND");
  for (const denied of [anonymous, wrongRole, foreign, foreignInvalid, missing, malformed]) {
    expect(denied.body.survey).toBeUndefined();
    expect(denied.text).not.toContain("closesAt");
  }

  const publishedChange = await owner.put(path(published.id)).send({
    closesAt: valid.closesAt, expectedUpdatedAt: before[1].updatedAt.toISOString()
  });
  expect([publishedChange.status, publishedChange.body.error.code]).toEqual([409, "INVALID_TRANSITION"]);
  expect(await snapshot()).toEqual(before);
  expect(await db.surveyLifecycleEvent.count()).toBe(0);
});

test("TEST-187 the deadline removes the survey from open list/detail while saved history and aggregate stay unchanged", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const deadline = Date.now() + 30_000;
  const open = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  const foreignCourse = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe231, status: "PUBLISHED" });
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  await db.survey.updateMany({ where: { id: { in: [open.id, foreignCourse.id, draft.id] } }, data: { closesAt: new Date(deadline) } });
  const student = await loginAs(app, fixture.student1.email);
  const other = await loginAs(app, fixture.student2.email);
  const owner = await loginAs(app, fixture.owner1.email);
  const listed = async () => (await other.get("/api/surveys")).body.surveys.map((row: { id: number }) => row.id);

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(deadline - 1);
    expect(await listed()).toEqual([open.id]);
    expect((await other.get(`/api/surveys/${foreignCourse.id}`)).status).toBe(404);
    expect((await other.get(`/api/surveys/${draft.id}`)).status).toBe(404);
    const form = await other.get(`/api/surveys/${open.id}`);
    expect([form.status, form.body.survey.closesAt]).toEqual([200, new Date(deadline).toISOString()]);
    const saved = await student.post(`/api/surveys/${open.id}/responses`).send(ratingBody(open, 5));
    expect(saved.status).toBe(201);
    const summaryBefore = (await owner.get(`/api/owner/surveys/${open.id}/summary`)).body.summary;
    const historyBefore = (await student.get("/api/responses/mine")).body;

    vi.setSystemTime(deadline);
    expect(await listed()).toEqual([]);
    expect((await other.get(`/api/surveys/${open.id}`)).status).toBe(404);
    const staleForm = await other.post(`/api/surveys/${open.id}/responses`).send(ratingBody(open));
    expect([staleForm.status, staleForm.body.error.code]).toEqual([409, "SURVEY_NOT_OPEN"]);
    const historyAfter = await student.get("/api/responses/mine");
    expect(historyAfter.status).toBe(200);
    expect(historyAfter.body).toEqual(historyBefore);
    expect(JSON.stringify(historyAfter.body)).toContain(`"id":${saved.body.response.id}`);
    expect((await student.get(`/api/responses/${saved.body.response.id}`)).status).toBe(200);
    const summaryAfter = await owner.get(`/api/owner/surveys/${open.id}/summary`);
    expect(summaryAfter.status).toBe(200);
    expect(summaryAfter.body.summary).toEqual(summaryBefore);
    expect(summaryAfter.body.summary.responseCount).toBe(1);
    expect(await db.response.count({ where: { surveyId: open.id } })).toBe(1);
  } finally {
    vi.useRealTimers();
  }
});

test("TEST-189 close/submit, duplicate submits and lock-queued contention produce only defined serial outcomes", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const owner = await loginAs(app, fixture.owner1.email);
  const [first, second] = await Promise.all([
    loginAs(app, fixture.student1.email), loginAs(app, fixture.student1.email)
  ]);

  // Simultaneous duplicate submissions from one respondent: exactly one is stored.
  const duplicate = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  const pair = await Promise.all([
    first.post(`/api/surveys/${duplicate.id}/responses`).send(ratingBody(duplicate)),
    second.post(`/api/surveys/${duplicate.id}/responses`).send(ratingBody(duplicate, 2))
  ]);
  expect(pair.map(reply => reply.status).sort()).toEqual([201, 409]);
  expect(pair.find(reply => reply.status === 409)!.body.error.code).toBe("ALREADY_RESPONDED");
  expect(await db.response.count({ where: { surveyId: duplicate.id } })).toBe(1);
  expect(await db.answer.count({ where: { response: { surveyId: duplicate.id } } })).toBe(2);

  // Close queued before submit: the submission observes CLOSED after the lock and stores nothing.
  const closeFirst = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  let lock = await holdSurveyLock(closeFirst.id);
  const closing = owner.post(`/api/owner/surveys/${closeFirst.id}/close`).then(reply => reply);
  await waitForLockWaiters(1);
  const lateSubmit = first.post(`/api/surveys/${closeFirst.id}/responses`).send(ratingBody(closeFirst)).then(reply => reply);
  await waitForLockWaiters(2);
  lock.release();
  await lock.holder;
  const [closed, rejected] = await Promise.all([closing, lateSubmit]);
  expect(closed.status).toBe(200);
  expect([rejected.status, rejected.body.error.code]).toEqual([409, "SURVEY_NOT_OPEN"]);
  expect(await db.response.count({ where: { surveyId: closeFirst.id } })).toBe(0);

  // Submit queued before close: the response commits first, then the survey closes with it retained.
  const submitFirst = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  lock = await holdSurveyLock(submitFirst.id);
  const earlySubmit = first.post(`/api/surveys/${submitFirst.id}/responses`).send(ratingBody(submitFirst)).then(reply => reply);
  await waitForLockWaiters(1);
  const laterClose = owner.post(`/api/owner/surveys/${submitFirst.id}/close`).then(reply => reply);
  await waitForLockWaiters(2);
  lock.release();
  await lock.holder;
  const [accepted, closedAfter] = await Promise.all([earlySubmit, laterClose]);
  expect([accepted.status, closedAfter.status]).toEqual([201, 200]);
  expect(await db.survey.findUniqueOrThrow({ where: { id: submitFirst.id } })).toMatchObject({ status: "CLOSED" });
  expect(await db.response.count({ where: { surveyId: submitFirst.id } })).toBe(1);
}, 20_000);

test("TEST-197 both schedule/reopen lock winners commit a defined state and audit", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const owner = await loginAs(app, fixture.owner1.email);
  const reason = "Collect late feedback after the lab session";
  const nextDeadline = "2031-01-15T03:00:00.000Z";

  // Schedule queued first: reopen then runs against the committed new deadline at the same lifecycle version.
  const scheduleFirst = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "CLOSED" });
  let before = await db.survey.findUniqueOrThrow({ where: { id: scheduleFirst.id } });
  let lock = await holdSurveyLock(scheduleFirst.id);
  const schedule = owner.put(`/api/owner/surveys/${scheduleFirst.id}/schedule`)
    .send({ closesAt: nextDeadline, expectedUpdatedAt: before.updatedAt.toISOString() }).then(reply => reply);
  await waitForLockWaiters(1);
  const reopen = owner.post(`/api/owner/surveys/${scheduleFirst.id}/reopen`)
    .send({ reason, expectedVersion: before.statusVersion }).then(reply => reply);
  await waitForLockWaiters(2);
  lock.release();
  await lock.holder;
  const [scheduled, reopened] = await Promise.all([schedule, reopen]);
  expect([scheduled.status, reopened.status]).toEqual([200, 200]);
  expect(reopened.body.survey).toMatchObject({ status: "PUBLISHED", closesAt: nextDeadline, statusVersion: before.statusVersion + 1 });
  expect(await db.surveyLifecycleEvent.findMany({ where: { surveyId: scheduleFirst.id }, select: { action: true, version: true } }))
    .toEqual([{ action: "REOPEN", version: before.statusVersion + 1 }]);

  // Reopen queued first: its update invalidates the old schedule token, and a fresh token is refused on PUBLISHED.
  const reopenFirst = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "CLOSED" });
  before = await db.survey.findUniqueOrThrow({ where: { id: reopenFirst.id } });
  lock = await holdSurveyLock(reopenFirst.id);
  const reopenWins = owner.post(`/api/owner/surveys/${reopenFirst.id}/reopen`)
    .send({ reason, expectedVersion: before.statusVersion }).then(reply => reply);
  await waitForLockWaiters(1);
  const staleSchedule = owner.put(`/api/owner/surveys/${reopenFirst.id}/schedule`)
    .send({ closesAt: nextDeadline, expectedUpdatedAt: before.updatedAt.toISOString() }).then(reply => reply);
  await waitForLockWaiters(2);
  lock.release();
  await lock.holder;
  const [won, lost] = await Promise.all([reopenWins, staleSchedule]);
  expect(won.status).toBe(200);
  expect([lost.status, lost.body.error.code]).toEqual([409, "STALE_SURVEY"]);
  const afterReopen = await db.survey.findUniqueOrThrow({ where: { id: reopenFirst.id } });
  expect(afterReopen).toMatchObject({ status: "PUBLISHED", closesAt: null, statusVersion: before.statusVersion + 1 });
  const fresh = await owner.put(`/api/owner/surveys/${reopenFirst.id}/schedule`)
    .send({ closesAt: nextDeadline, expectedUpdatedAt: afterReopen.updatedAt.toISOString() });
  expect([fresh.status, fresh.body.error.code]).toEqual([409, "INVALID_TRANSITION"]);
  expect(await db.survey.findUniqueOrThrow({ where: { id: reopenFirst.id } })).toEqual(afterReopen);
  expect(await db.surveyLifecycleEvent.count({ where: { surveyId: reopenFirst.id } })).toBe(1);
}, 20_000);

test("TEST-190 an expired PUBLISHED survey closes, rejects past-deadline reopen, then clears and reopens without a second answer", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const deadline = Date.now() + 30_000;
  const survey = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  await db.survey.update({ where: { id: survey.id }, data: { closesAt: new Date(deadline) } });
  const original = await loginAs(app, fixture.student1.email);
  const newcomer = await loginAs(app, fixture.student2.email);
  const owner = await loginAs(app, fixture.owner1.email);
  const base = `/api/owner/surveys/${survey.id}`;
  const reason = "Second collection after the interrupted class";

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(deadline - 1);
    const saved = await original.post(`/api/surveys/${survey.id}/responses`).send(ratingBody(survey, 3));
    expect(saved.status).toBe(201);

    vi.setSystemTime(deadline + 1);
    expect((await owner.post(`${base}/close`)).status).toBe(200);
    let current = await db.survey.findUniqueOrThrow({ where: { id: survey.id } });
    const pastReopen = await owner.post(`${base}/reopen`).send({ reason, expectedVersion: current.statusVersion });
    expect([pastReopen.status, pastReopen.body.error.code]).toEqual([409, "CLOSING_TIME_PASSED"]);
    expect(await db.survey.findUniqueOrThrow({ where: { id: survey.id } })).toEqual(current);

    const cleared = await owner.put(`${base}/schedule`).send({ closesAt: null, expectedUpdatedAt: current.updatedAt.toISOString() });
    expect([cleared.status, cleared.body.survey.closesAt]).toEqual([200, null]);
    current = await db.survey.findUniqueOrThrow({ where: { id: survey.id } });
    const reopened = await owner.post(`${base}/reopen`).send({ reason, expectedVersion: current.statusVersion });
    expect([reopened.status, reopened.body.survey.status]).toEqual([200, "PUBLISHED"]);

    const again = await original.post(`/api/surveys/${survey.id}/responses`).send(ratingBody(survey, 5));
    expect([again.status, again.body.error.code]).toEqual([409, "ALREADY_RESPONDED"]);
    const fresh = await newcomer.post(`/api/surveys/${survey.id}/responses`).send(ratingBody(survey, 4));
    expect(fresh.status).toBe(201);

    const kept = await db.answer.findMany({ where: { responseId: saved.body.response.id }, orderBy: { questionId: "asc" } });
    expect(kept[0].ratingValue).toBe(3);
    expect(await db.response.count({ where: { surveyId: survey.id } })).toBe(2);
    const events = await db.surveyLifecycleEvent.findMany({ where: { surveyId: survey.id }, orderBy: { version: "asc" } });
    expect(events.map(event => [event.action, event.fromStatus, event.toStatus])).toEqual([
      ["CLOSE", "PUBLISHED", "CLOSED"], ["REOPEN", "CLOSED", "PUBLISHED"]
    ]);
    expect(events[1].reason).toBe(reason);
    const history = await owner.get(`${base}/lifecycle`);
    expect(history.status).toBe(200);
    expect(history.body.events).toHaveLength(2);
  } finally {
    vi.useRealTimers();
  }
});

test("TEST-196 one frozen millisecond still yields strictly increasing tokens, versions and physical event times", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const draft = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "DRAFT" });
  const owner = await loginAs(app, fixture.owner1.email);
  const base = `/api/owner/surveys/${draft.id}`;
  const frozen = new Date(Date.now() + 60_000);
  const tokens: number[] = [];
  const read = async () => {
    const row = await db.survey.findUniqueOrThrow({ where: { id: draft.id } });
    tokens.push(row.updatedAt.getTime());
    return row;
  };

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(frozen);
    const initial = await read();
    const scheduled = await owner.put(`${base}/schedule`).send({
      closesAt: "2031-03-01T00:00:00.000Z", expectedUpdatedAt: initial.updatedAt.toISOString()
    });
    expect(scheduled.status).toBe(200);
    const afterSchedule = await read();
    expect((await owner.post(`${base}/publish`)).status).toBe(200);
    await read();
    expect((await owner.post(`${base}/close`)).status).toBe(200);
    const afterClose = await read();
    const reopened = await owner.post(`${base}/reopen`).send({
      reason: "Reopen within the same millisecond", expectedVersion: afterClose.statusVersion
    });
    expect(reopened.status).toBe(200);
    const final = await read();

    for (let index = 1; index < tokens.length; index++) expect(tokens[index]).toBeGreaterThan(tokens[index - 1]);
    expect(final.statusVersion).toBe(initial.statusVersion + 3);
    const events = await db.surveyLifecycleEvent.findMany({ where: { surveyId: draft.id }, orderBy: { version: "asc" } });
    expect(events.map(event => [event.action, event.version])).toEqual([
      ["PUBLISH", initial.statusVersion + 1], ["CLOSE", initial.statusVersion + 2], ["REOPEN", initial.statusVersion + 3]
    ]);
    for (const event of events) expect(event.occurredAt.getTime()).toBe(frozen.getTime());

    const staleSchedule = await owner.put(`${base}/schedule`).send({
      closesAt: null, expectedUpdatedAt: afterSchedule.updatedAt.toISOString()
    });
    expect([staleSchedule.status, staleSchedule.body.error.code]).toEqual([409, "STALE_SURVEY"]);
    expect(await db.survey.findUniqueOrThrow({ where: { id: draft.id } })).toEqual(final);
  } finally {
    vi.useRealTimers();
  }
});

test("TEST-198 a deadline denial and an audit insert failure leave schedule, timestamps, version, answers and audit identical", async () => {
  await resetDb();
  const fixture = await seedFixture();
  const app = createApp();
  const db = getPrisma();
  const survey = await makeSurvey({ owner: fixture.owner1, course: fixture.cpe334, status: "PUBLISHED" });
  const student = await loginAs(app, fixture.student1.email);
  expect((await student.post(`/api/surveys/${survey.id}/responses`).send(ratingBody(survey, 2))).status).toBe(201);
  const owner = await loginAs(app, fixture.owner1.email);
  const base = `/api/owner/surveys/${survey.id}`;
  expect((await owner.post(`${base}/close`)).status).toBe(200);
  const deadline = new Date(Date.now() + 30_000);
  const closed = await db.survey.findUniqueOrThrow({ where: { id: survey.id } });
  expect((await owner.put(`${base}/schedule`).send({
    closesAt: deadline.toISOString(), expectedUpdatedAt: closed.updatedAt.toISOString()
  })).status).toBe(200);
  const snapshot = () => db.survey.findUniqueOrThrow({
    where: { id: survey.id },
    include: {
      questions: { orderBy: { position: "asc" }, include: { options: true } },
      responses: { include: { answers: true } },
      lifecycleEvents: { orderBy: { id: "asc" } }
    }
  });
  const before = await snapshot();
  const reason = "Reopen for students who missed the session";

  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(deadline);
    const expired = await owner.post(`${base}/reopen`).send({ reason, expectedVersion: before.statusVersion });
    expect([expired.status, expired.body.error.code]).toEqual([409, "CLOSING_TIME_PASSED"]);
    expect(await snapshot()).toEqual(before);
  } finally {
    vi.useRealTimers();
  }

  const [target] = await db.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
  expect(target.name).toBe("classpulse_test");
  await db.$executeRawUnsafe(`CREATE FUNCTION "f08_fail_audit_test"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic audit failure'; END; $$`);
  try {
    await db.$executeRawUnsafe(`CREATE TRIGGER "f08_fail_audit_test" BEFORE INSERT ON "SurveyLifecycleEvent" FOR EACH ROW EXECUTE FUNCTION "f08_fail_audit_test"()`);
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(deadline.getTime() - 1);
      const failed = await owner.post(`${base}/reopen`).send({ reason, expectedVersion: before.statusVersion });
      expect(failed.status).toBe(500);
      expect(failed.body).toEqual({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
    } finally {
      vi.useRealTimers();
    }
    expect(await snapshot()).toEqual(before);
  } finally {
    await db.$executeRawUnsafe(`DROP TRIGGER IF EXISTS "f08_fail_audit_test" ON "SurveyLifecycleEvent"`);
    await db.$executeRawUnsafe(`DROP FUNCTION IF EXISTS "f08_fail_audit_test"()`);
  }
});
