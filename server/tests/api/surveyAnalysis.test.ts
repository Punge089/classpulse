import { afterAll, beforeEach, describe, expect, test } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app";
import { getPrisma } from "../../src/prisma";
import { loginAs } from "../helpers/auth";
import { makeSurvey, resetDb, seedFixture, type Fixture } from "../helpers/fixture";

const app = createApp();
const prisma = getPrisma();
let f: Fixture;

type AnalysisQuestion = {
  questionId: number;
  prompt: string;
  type: string;
  rating?: { average: number | null; distribution: Record<"1" | "2" | "3" | "4" | "5", number> };
  choice?: { options: Array<{ optionId: number; label: string; count: number }> };
};
type AnalysisBody = {
  selection: { section: string | number; textQuestionId: number | null; limit: number };
  sections: Array<{ id: number; label: string }>;
  summary: {
    surveyId: number;
    status: string;
    responseCount: number;
    responseRate: { respondedEligible: number; eligible: number; percent: number | null };
    questions: AnalysisQuestion[];
  };
  textQuestions: Array<{ id: number; position: number; prompt: string }>;
  selectedTextQuestionId: number | null;
  textPage: { values: string[]; nextCursor: string | null };
};
type AnswerInput = {
  questionId: number;
  ratingValue?: number;
  optionId?: number;
  textValue?: string | null;
};

const analysisPath = (surveyId: number) => "/api/owner/surveys/" + surveyId + "/analysis";

beforeEach(async () => {
  await resetDb();
  f = await seedFixture();
});
afterAll(async () => {
  await prisma.$disconnect();
});

async function makeSection(courseId: number, code: string, label = code) {
  return prisma.courseSection.create({ data: { courseId, code, label } });
}

async function insertResponse(
  surveyId: number,
  respondentId: number,
  sectionIdAtSubmission: number | null,
  answers: AnswerInput[]
) {
  return prisma.response.create({
    data: {
      surveyId,
      respondentId,
      sectionIdAtSubmission,
      answers: { create: answers }
    },
    select: { id: true, answers: { select: { id: true } } }
  });
}

async function setEnrollmentSection(courseId: number, userId: number, sectionId: number | null) {
  await prisma.$executeRawUnsafe(
    'UPDATE "Enrollment" SET "sectionId" = $1 WHERE "courseId" = $2 AND "userId" = $3',
    sectionId, courseId, userId
  );
}

async function makeRespondent(number: number) {
  return prisma.user.create({
    data: {
      email: "analysis-student" + number + "@classpulse.test",
      fullName: "Analysis Student " + number,
      role: "RESPONDENT",
      passwordHash: "unused-test-hash"
    }
  });
}

function analysisOf(response: { body: { analysis?: AnalysisBody } }): AnalysisBody {
  expect(response.body.analysis).toBeDefined();
  return response.body.analysis as AnalysisBody;
}

describe("F-13 identified owner survey analysis", () => {
  test("TEST-260 applies All, same-course section and Unassigned filters to exact persisted aggregates", async () => {
    const survey = await makeSurvey({
      course: f.cpe334,
      owner: f.owner1,
      questions: [
        { prompt: "Pace", type: "RATING" },
        { prompt: "Recommend", type: "SINGLE_CHOICE", options: ["Yes", "No"] },
        { prompt: "What helped?", type: "TEXT", required: false }
      ]
    });
    const [rating, choice, textQuestion] = survey.questions;
    const sectionA = await makeSection(f.cpe334.id, "A", "Section A");
    const sectionB = await makeSection(f.cpe334.id, "B", "Section B");
    await insertResponse(survey.id, f.student1.id, sectionA.id, [
      { questionId: rating.id, ratingValue: 4 },
      { questionId: choice.id, optionId: choice.options[0].id },
      { questionId: textQuestion.id, textValue: "Practice examples" }
    ]);
    await insertResponse(survey.id, f.student2.id, sectionB.id, [
      { questionId: rating.id, ratingValue: 2 },
      { questionId: choice.id, optionId: choice.options[1].id }
    ]);
    await insertResponse(survey.id, f.student3.id, null, [
      { questionId: rating.id, ratingValue: 5 },
      { questionId: choice.id, optionId: choice.options[0].id }
    ]);

    const owner = await loginAs(app, "ann.lee@classpulse.test");
    const allResponse = await owner.get(analysisPath(survey.id));
    expect(allResponse.status).toBe(200);
    const all = analysisOf(allResponse);
    expect(all.summary.responseCount).toBe(3);
    expect(all.summary.questions[0]).toMatchObject({
      questionId: rating.id,
      rating: { average: 3.67, distribution: { "1": 0, "2": 1, "3": 0, "4": 1, "5": 1 } }
    });
    expect(all.summary.questions[1]).toMatchObject({
      questionId: choice.id,
      choice: { options: [
        { optionId: choice.options[0].id, label: "Yes", count: 2 },
        { optionId: choice.options[1].id, label: "No", count: 1 }
      ] }
    });
    expect(all.sections).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: sectionA.id, label: "Section A" }),
      expect.objectContaining({ id: sectionB.id, label: "Section B" })
    ]));

    const sectionResult = await owner.get(analysisPath(survey.id) + "?section=" + sectionA.id);
    expect(sectionResult.status).toBe(200);
    const section = analysisOf(sectionResult);
    expect(section.summary.responseCount).toBe(1);
    expect(section.summary.questions[0].rating?.average).toBe(4);

    const unassignedResult = await owner.get(analysisPath(survey.id) + "?section=unassigned");
    expect(unassignedResult.status).toBe(200);
    const unassigned = analysisOf(unassignedResult);
    expect(unassigned.summary.responseCount).toBe(1);
    expect(unassigned.summary.questions[0].rating?.average).toBe(5);
  });

  test("TEST-261 a roster transfer leaves old responses in their submission-time section", async () => {
    const survey = await makeSurvey({ course: f.cpe334, owner: f.owner1 });
    const [rating] = survey.questions;
    const sectionA = await makeSection(f.cpe334.id, "A", "Section A");
    const sectionB = await makeSection(f.cpe334.id, "B", "Section B");
    await setEnrollmentSection(f.cpe334.id, f.student1.id, sectionA.id);
    const saved = await insertResponse(survey.id, f.student1.id, sectionA.id, [
      { questionId: rating.id, ratingValue: 5 }
    ]);
    const owner = await loginAs(app, "ann.lee@classpulse.test");
    await setEnrollmentSection(f.cpe334.id, f.student1.id, sectionB.id);

    const inOriginalSection = await owner.get(analysisPath(survey.id) + "?section=" + sectionA.id);
    const inNewSection = await owner.get(analysisPath(survey.id) + "?section=" + sectionB.id);
    expect(inOriginalSection.status).toBe(200);
    expect(analysisOf(inOriginalSection).summary.responseCount).toBe(1);
    expect(inNewSection.status).toBe(200);
    expect(analysisOf(inNewSection).summary.responseCount).toBe(0);
    expect((await prisma.response.findUniqueOrThrow({ where: { id: saved.id } })).sectionIdAtSubmission).toBe(sectionA.id);
  });

  test("TEST-262 returns selected TEXT values, preserves whitespace and excludes identities and row keys", async () => {
    const survey = await makeSurvey({
      course: f.cpe334,
      owner: f.owner1,
      questions: [
        { prompt: "What helped?", type: "TEXT", required: false },
        { prompt: "Anything else?", type: "TEXT", required: false }
      ]
    });
    const [helped, other] = survey.questions;
    const sectionA = await makeSection(f.cpe334.id, "A", "Section A");
    const sectionB = await makeSection(f.cpe334.id, "B", "Section B");
    await insertResponse(survey.id, f.student1.id, sectionA.id, [
      { questionId: helped.id, textValue: "  practice  " },
      { questionId: other.id, textValue: "<script>plain text</script>" }
    ]);
    await insertResponse(survey.id, f.student2.id, sectionB.id, [
      { questionId: helped.id, textValue: "examples" }
    ]);
    await insertResponse(survey.id, f.student3.id, sectionA.id, []);

    const owner = await loginAs(app, "ann.lee@classpulse.test");
    const result = await owner.get(analysisPath(survey.id) + "?section=" + sectionA.id + "&textQuestionId=" + helped.id);
    expect(result.status).toBe(200);
    const body = analysisOf(result);
    expect(body.textQuestions).toEqual([
      { id: helped.id, position: helped.position, prompt: helped.prompt },
      { id: other.id, position: other.position, prompt: other.prompt }
    ]);
    expect(body.selectedTextQuestionId).toBe(helped.id);
    expect(body.textPage).toMatchObject({ values: ["  practice  "], nextCursor: null });
    const serialized = JSON.stringify(result.body);
    expect(serialized).not.toMatch(/respondentId|responseId|answerId|submittedAt|fullName|email|student1@classpulse\.test/);
    expect(serialized).not.toContain("<script>");
  });

  test("TEST-263 cursor pages stay bounded across later inserts and reject reuse under another selection", async () => {
    const survey = await makeSurvey({
      course: f.cpe334,
      owner: f.owner1,
      questions: [{ prompt: "What helped?", type: "TEXT", required: false }]
    });
    const [question] = survey.questions;
    const firstFour = [f.student1, f.student2, f.student3, await makeRespondent(4)];
    const savedRows: number[] = [];
    for (let index = 0; index < firstFour.length; index++) {
      const inserted = await insertResponse(survey.id, firstFour[index].id, null, [
        { questionId: question.id, textValue: "answer " + (index + 1) }
      ]);
      savedRows.push(inserted.answers[0].id);
    }

    const owner = await loginAs(app, "ann.lee@classpulse.test");
    const first = await owner.get(analysisPath(survey.id) + "?limit=2&textQuestionId=" + question.id);
    expect(first.status).toBe(200);
    const firstPage = analysisOf(first).textPage;
    expect(firstPage.values).toEqual(["answer 1", "answer 2"]);
    expect(firstPage.nextCursor).toEqual(expect.any(String));
    expect(firstPage.nextCursor).not.toMatch(/^\d+$/);
    expect(JSON.stringify(first.body)).not.toMatch(/answerId|responseId/);

    await insertResponse(survey.id, (await makeRespondent(5)).id, null, [
      { questionId: question.id, textValue: "later insert" }
    ]);
    const second = await owner.get(
      analysisPath(survey.id) + "?limit=2&textQuestionId=" + question.id + "&cursor=" + encodeURIComponent(firstPage.nextCursor!)
    );
    expect(second.status).toBe(200);
    const secondPage = analysisOf(second).textPage;
    expect(secondPage.values).toEqual(["answer 3", "answer 4"]);
    expect(secondPage.nextCursor).toBeNull();

    const wrongSelection = await owner.get(
      analysisPath(survey.id) + "?section=unassigned&limit=2&textQuestionId=" + question.id +
      "&cursor=" + encodeURIComponent(firstPage.nextCursor!)
    );
    expect(wrongSelection.status).toBe(400);
    expect(wrongSelection.body).not.toHaveProperty("analysis");
  });

  test("TEST-264 enforces authentication, OWNER role, ownership and strict query validation without leaking data", async () => {
    const survey = await makeSurvey({
      course: f.cpe334,
      owner: f.owner1,
      questions: [
        { prompt: "Pace", type: "RATING" },
        { prompt: "What helped?", type: "TEXT", required: false }
      ]
    });
    const [rating] = survey.questions;
    const foreignSection = await makeSection(f.cpe231.id, "FOREIGN", "Foreign section");
    const outsider = await loginAs(app, "ben.kim@classpulse.test");
    const respondent = await loginAs(app, "student1@classpulse.test");
    const owner = await loginAs(app, "ann.lee@classpulse.test");

    const denied = [
      await request(app).get(analysisPath(survey.id)),
      await respondent.get(analysisPath(survey.id)),
      await outsider.get(analysisPath(survey.id)),
      await owner.get(analysisPath(survey.id) + "?section=" + foreignSection.id),
      await owner.get(analysisPath(survey.id) + "?textQuestionId=" + rating.id),
      await owner.get(analysisPath(survey.id) + "?section=all&section=unassigned"),
      await owner.get(analysisPath(survey.id) + "?unexpected=1")
    ];
    expect(denied.map(result => result.status)).toEqual([401, 403, 404, 400, 400, 400, 400]);
    expect(denied[0].body.error.code).toBe("UNAUTHENTICATED");
    expect(denied[1].body.error.code).toBe("FORBIDDEN");
    expect(denied[2].body.error.code).toBe("NOT_FOUND");
    for (const result of denied) expect(result.body).not.toHaveProperty("analysis");
  });

  test("TEST-265 denies anonymous analysis without weakening the legacy threshold at zero, four and five", async () => {
    const survey = await makeSurvey({
      course: f.cpe334,
      owner: f.owner1,
      questions: [
        { prompt: "Rate the pace", type: "RATING", required: true },
        { prompt: "Additional feedback", type: "TEXT", required: false }
      ]
    });
    const [rating, feedback] = survey.questions;
    await prisma.survey.update({ where: { id: survey.id }, data: { mode: "ANONYMOUS" } });
    const owner = await loginAs(app, f.owner1.email);
    const summaryPath = "/api/owner/surveys/" + survey.id + "/summary";
    const expectAnalysisUnavailable = async () => {
      const result = await owner.get(analysisPath(survey.id));
      expect(result.status).toBe(409);
      expect(result.body.error.code).toBe("ANALYSIS_NOT_AVAILABLE");
      expect(result.body).not.toHaveProperty("analysis");
      expect(result.body).not.toHaveProperty("summary");
    };

    const zero = await owner.get(summaryPath);
    expect(zero.status).toBe(200);
    expect(zero.body.summary).toEqual({
      surveyId: survey.id, status: survey.status, mode: "ANONYMOUS", suppressed: true
    });
    await expectAnalysisUnavailable();

    const extraRespondents = await Promise.all([1, 2, 3].map(index => prisma.user.create({
      data: {
        email: "analysis-anonymous-" + index + "@classpulse.test",
        fullName: "Analysis Anonymous " + index,
        role: "RESPONDENT",
        passwordHash: f.student1.passwordHash,
        enrollments: { create: { courseId: f.cpe334.id } }
      }
    })));
    const respondents = [f.student1, f.student2, ...extraRespondents];
    const answers = { answers: [
      { questionId: rating.id, ratingValue: 4 },
      { questionId: feedback.id, textValue: "Synthetic anonymous feedback" }
    ] };
    for (const respondent of respondents.slice(0, 4)) {
      const submission = await (await loginAs(app, respondent.email))
        .post("/api/surveys/" + survey.id + "/responses").send(answers);
      expect(submission.status).toBe(201);
    }

    const four = await owner.get(summaryPath);
    expect(four.status).toBe(200);
    expect(four.body).toEqual(zero.body);
    await expectAnalysisUnavailable();

    const fifth = await (await loginAs(app, respondents[4].email))
      .post("/api/surveys/" + survey.id + "/responses").send(answers);
    expect(fifth.status).toBe(201);
    const five = await owner.get(summaryPath);
    expect(five.status).toBe(200);
    expect(five.body.summary).toEqual({
      surveyId: survey.id,
      status: survey.status,
      mode: "ANONYMOUS",
      suppressed: false,
      responseCount: 5,
      questions: [
        { questionId: rating.id, prompt: "Rate the pace", type: "RATING",
          rating: { average: 4, distribution: { "1": 0, "2": 0, "3": 0, "4": 5, "5": 0 } } },
        { questionId: feedback.id, prompt: "Additional feedback", type: "TEXT", text: { answeredCount: 5 } }
      ]
    });
    expect(JSON.stringify(five.body.summary)).not.toContain("@classpulse.test");
    await expectAnalysisUnavailable();
  });

  test("TEST-267 preserves the legacy summary and stored response snapshots while its roster rate stays survey-wide", async () => {
    const survey = await makeSurvey({ course: f.cpe334, owner: f.owner1 });
    const [rating, choice] = survey.questions;
    const sectionA = await makeSection(f.cpe334.id, "A", "Section A");
    const sectionB = await makeSection(f.cpe334.id, "B", "Section B");
    await setEnrollmentSection(f.cpe334.id, f.student1.id, sectionA.id);
    await setEnrollmentSection(f.cpe334.id, f.student2.id, sectionB.id);
    await prisma.enrollment.create({ data: { courseId: f.cpe334.id, userId: f.student3.id } });
    const responseA = await insertResponse(survey.id, f.student1.id, sectionA.id, [
      { questionId: rating.id, ratingValue: 4 },
      { questionId: choice.id, optionId: choice.options[0].id }
    ]);
    const responseB = await insertResponse(survey.id, f.student2.id, sectionB.id, [
      { questionId: rating.id, ratingValue: 2 },
      { questionId: choice.id, optionId: choice.options[1].id }
    ]);
    const owner = await loginAs(app, "ann.lee@classpulse.test");
    const summaryBefore = await owner.get("/api/owner/surveys/" + survey.id + "/summary");
    expect(summaryBefore.status).toBe(200);
    expect(summaryBefore.body.summary).toMatchObject({
      surveyId: survey.id,
      responseCount: 2,
      responseRate: { respondedEligible: 2, eligible: 3, percent: 66.67 }
    });

    const selectedSection = await owner.get(analysisPath(survey.id) + "?section=" + sectionA.id);
    expect(selectedSection.status).toBe(200);
    expect(analysisOf(selectedSection).summary.responseCount).toBe(1);

    await setEnrollmentSection(f.cpe334.id, f.student2.id, sectionA.id);
    const summaryAfter = await owner.get("/api/owner/surveys/" + survey.id + "/summary");
    expect(summaryAfter.status).toBe(200);
    expect(summaryAfter.body.summary).toEqual(summaryBefore.body.summary);
    const stored = await prisma.response.findMany({
      where: { surveyId: survey.id },
      orderBy: { id: "asc" },
      select: { id: true, sectionIdAtSubmission: true }
    });
    expect(stored).toEqual([
      { id: responseA.id, sectionIdAtSubmission: sectionA.id },
      { id: responseB.id, sectionIdAtSubmission: sectionB.id }
    ]);
  });
});
