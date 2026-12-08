import type { Prisma } from "@prisma/client";
import { ApiError } from "./errors";
import { summarize, type SummaryQuestion } from "./summary";
import { getPrisma } from "../prisma";

const maxResponses = 5_000;
const maxRows = 100_000;
const anonymousThreshold = 5;
const identifiedColumns = [
  "response_id", "respondent_name", "respondent_email", "submitted_at",
  "question_position", "question_text", "question_type", "answer"
];
const anonymousColumns = [
  "question_position", "question_text", "question_type", "metric",
  "bucket_position", "bucket_label", "value"
];
const ratingBuckets = ["1", "2", "3", "4", "5"] as const;

function csvCell(text: string): string {
  const protectedText = /^[\s\p{Cc}\p{Cf}]*[=+\-@\t\r\n]/u.test(text)
    ? "'" + text
    : text;
  return /[",\r\n]/.test(protectedText) ? '"' + protectedText.replaceAll('"', '""') + '"' : protectedText;
}

function csvRow(values: string[]): string {
  return values.map(csvCell).join(",");
}

function invalidStoredAnswer(): never {
  throw new ApiError(500, "INTERNAL_ERROR", "The export could not be prepared");
}

function checkSize(responseCount: number, rowCount: number): void {
  if (responseCount > maxResponses || rowCount > maxRows) {
    throw new ApiError(409, "EXPORT_TOO_LARGE", "This survey exceeds the export size limit");
  }
}

type StoredOption = { questionId: number; label: string; position: number };
type StoredAnswer = {
  ratingValue: number | null;
  optionId: number | null;
  textValue: string | null;
  option: StoredOption | null;
  selections: { option: StoredOption }[];
};

function identifiedValue(question: SummaryQuestion, answer: StoredAnswer | undefined): string {
  if (!answer) {
    if (question.required) invalidStoredAnswer();
    return "";
  }
  const options = answer.selections ?? [];
  switch (question.type) {
    case "RATING": {
      const rating = answer.ratingValue;
      if (rating === null || !Number.isInteger(rating) || rating < 1 || rating > 5 ||
          answer.optionId !== null || answer.textValue != null || options.length > 0) invalidStoredAnswer();
      return String(rating);
    }
    case "SINGLE_CHOICE":
      if (answer.ratingValue !== null || answer.textValue != null || options.length > 0 ||
          answer.option?.questionId !== question.id) invalidStoredAnswer();
      return JSON.stringify([answer.option.label]);
    case "TEXT":
      if (answer.textValue == null || answer.ratingValue !== null ||
          answer.optionId !== null || options.length > 0) invalidStoredAnswer();
      return answer.textValue;
    case "MULTI_CHOICE":
      if (answer.ratingValue !== null || answer.optionId !== null || answer.textValue != null ||
          options.length === 0 || options.some(({ option }) => option.questionId !== question.id)) {
        invalidStoredAnswer();
      }
      return JSON.stringify(options.map(({ option }) => option)
        .sort((left, right) => left.position - right.position).map(option => option.label));
  }
}

async function readAnonymousCsv(db: Prisma.TransactionClient, surveyId: number, questions: SummaryQuestion[]) {
  const count = await db.anonymousAnswerBatch.count({ where: { surveyId } });
  if (count < anonymousThreshold) {
    throw new ApiError(409, "ANONYMOUS_THRESHOLD_NOT_MET", "Anonymous results are available after five submissions.");
  }
  const rowCount = questions.reduce((total, question) => {
    switch (question.type) {
      case "RATING": return total + 1 + ratingBuckets.length;
      case "SINGLE_CHOICE": return total + question.options.length;
      case "MULTI_CHOICE": return total + 1 + question.options.length;
      case "TEXT": return total + 1;
    }
  }, 0);
  checkSize(count, rowCount);

  const [answers, textCounts] = await Promise.all([
    db.anonymousAnswer.findMany({
      where: { surveyId, questionType: { not: "TEXT" } },
      select: {
        questionId: true, ratingValue: true, optionId: true,
        selections: { select: { optionId: true } }
      }
    }),
    db.anonymousAnswer.groupBy({
      by: ["questionId"],
      where: { surveyId, questionType: "TEXT", textValue: { not: null } },
      _count: { _all: true }
    })
  ]);
  const textAnsweredByQuestion = new Map(textCounts.map(row => [row.questionId, row._count._all]));
  const summary = summarize(questions, answers.map(({ selections, ...answer }) => ({
    ...answer, optionIds: selections.map(selection => selection.optionId), textValue: null
  })), count);
  const questionById = new Map(questions.map(question => [question.id, question]));

  const lines = [csvRow(anonymousColumns)];
  for (const result of summary.questions) {
    const question = questionById.get(result.questionId)!;
    const prefix = [String(question.position), question.prompt, result.type];
    if (result.type === "RATING") {
      lines.push(csvRow([...prefix, "rating_average", "", "", result.rating.average?.toString() ?? ""]));
      for (const bucket of ratingBuckets) {
        lines.push(csvRow([...prefix, "rating_count", bucket, "", String(result.rating.distribution[bucket])]));
      }
    } else if (result.type === "TEXT") {
      lines.push(csvRow([...prefix, "answered_count", "", "", String(textAnsweredByQuestion.get(question.id) ?? 0)]));
    } else {
      if (result.type === "MULTI_CHOICE") {
        lines.push(csvRow([...prefix, "answered_count", "", "", String(result.multiChoice.answeredCount)]));
      }
      const tallies = result.type === "MULTI_CHOICE" ? result.multiChoice.options : result.choice.options;
      const countByOption = new Map(tallies.map(option => [option.optionId, option.count]));
      for (const option of question.options) {
        lines.push(csvRow([...prefix, "option_count", String(option.position), option.label,
          String(countByOption.get(option.id) ?? 0)]));
      }
    }
  }
  return lines.join("\r\n") + "\r\n";
}

/** Prepare a bounded export from one coherent snapshot; the route owns HTTP headers. */
export async function readSurveyCsv(ownerId: number, surveyId: number, hasUnsupportedQuery = false): Promise<string> {
  const prisma = getPrisma();
  return prisma.$transaction(async db => {
    const survey = await db.survey.findFirst({
      where: { id: surveyId, ownerId },
      select: {
        mode: true, status: true, questions: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
          select: {
            id: true, position: true, type: true, prompt: true, required: true,
            options: {
              orderBy: [{ position: "asc" }, { id: "asc" }],
              select: { id: true, position: true, label: true }
            }
          }
        }
      }
    });
    if (!survey) throw new ApiError(404, "NOT_FOUND", "Survey not found");
    if (hasUnsupportedQuery) {
      throw new ApiError(400, "VALIDATION_ERROR", "The export does not accept query parameters");
    }
    if (survey.status !== "PUBLISHED" && survey.status !== "CLOSED") {
      throw new ApiError(409, "EXPORT_NOT_AVAILABLE", "Export is unavailable for this survey");
    }
    if (survey.mode === "ANONYMOUS") return readAnonymousCsv(db, surveyId, survey.questions);

    const count = await db.response.count({ where: { surveyId } });
    checkSize(count, count * survey.questions.length);
    const optionFields = { questionId: true, label: true, position: true } as const;
    const responses = await db.response.findMany({
      where: { surveyId },
      orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
      select: {
        id: true, submittedAt: true,
        respondent: { select: { fullName: true, email: true } },
        answers: {
          select: {
            questionId: true, ratingValue: true, optionId: true, textValue: true,
            option: { select: optionFields },
            selections: { select: { option: { select: optionFields } } }
          }
        }
      }
    });

    const lines = [csvRow(identifiedColumns)];
    for (const response of responses) {
      const saved = new Map(response.answers.map(answer => [answer.questionId, answer]));
      const identity = [
        String(response.id), response.respondent.fullName, response.respondent.email, response.submittedAt.toISOString()
      ];
      for (const question of survey.questions) {
        const value = identifiedValue(question, saved.get(question.id));
        saved.delete(question.id);
        lines.push(csvRow([...identity, String(question.position), question.prompt, question.type, value]));
      }
      if (saved.size !== 0) invalidStoredAnswer();
    }
    return lines.join("\r\n") + "\r\n";
  }, { isolationLevel: "RepeatableRead" });
}
