import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { ApiError, type FieldError } from "./errors";
import { currentRosterRate } from "./sectionEligibility";
import { summarize } from "./summary";
import { getPrisma } from "../prisma";

type SectionFilter = "all" | "unassigned" | number;
type AnalysisQuery = {
  section: SectionFilter;
  textQuestionId: number | null;
  limit: number;
  cursor: string | null;
};
type CursorPayload = {
  version: 1;
  userId: number;
  surveyId: number;
  section: SectionFilter;
  textQuestionId: number;
  limit: number;
  afterId: number;
  watermarkId: number;
  expiresAt: number;
};
type AnalysisResult = {
  selection: { section: SectionFilter; textQuestionId: number | null; limit: number };
  sections: Array<{ id: number; label: string }>;
  summary: {
    surveyId: number;
    status: string;
    responseCount: number;
    responseRate: { respondedEligible: number; eligible: number; percent: number | null };
    questions: ReturnType<typeof summarize>["questions"];
  };
  textQuestions: Array<{ id: number; position: number; prompt: string }>;
  selectedTextQuestionId: number | null;
  textPage: { values: string[]; nextCursor: string | null };
};

const cursorKey = randomBytes(32);
const cursorLifetimeMs = 15 * 60 * 1000;
const maxPostgresInt = 2147483647;

function validation(field: string, message: string): ApiError {
  return new ApiError(400, "VALIDATION_ERROR", "Check the analysis filters", [{ field, message }]);
}

function positiveInteger(raw: string, field: string): number {
  if (!/^[1-9]\d*$/.test(raw)) throw validation(field, "Use a positive integer");
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed > maxPostgresInt) {
    throw validation(field, "Use a positive integer");
  }
  return parsed;
}

function parseQuery(originalUrl: string): AnalysisQuery {
  const url = new URL(originalUrl, "http://classpulse.invalid");
  const params = url.searchParams;
  const allowed = new Set(["section", "textQuestionId", "limit", "cursor"]);
  const details: FieldError[] = [];
  for (const key of new Set(params.keys())) {
    if (!allowed.has(key)) details.push({ field: key, message: "Unexpected query parameter" });
    if (params.getAll(key).length !== 1) details.push({ field: key, message: "Provide this parameter only once" });
  }
  if (details.length) throw new ApiError(400, "VALIDATION_ERROR", "Check the analysis filters", details);

  const rawSection = params.get("section") ?? "all";
  let section: SectionFilter;
  if (rawSection === "all" || rawSection === "unassigned") section = rawSection;
  else section = positiveInteger(rawSection, "section");

  const rawQuestionId = params.get("textQuestionId");
  const textQuestionId = rawQuestionId === null ? null : positiveInteger(rawQuestionId, "textQuestionId");
  const rawLimit = params.get("limit");
  let limit = 25;
  if (rawLimit !== null) {
    if (!/^(?:[1-9]|[1-4]\d|50)$/.test(rawLimit)) throw validation("limit", "Limit must be from 1 to 50");
    limit = Number(rawLimit);
  }
  const cursor = params.get("cursor");
  if (cursor !== null && (cursor.length === 0 || cursor.length > 512)) {
    throw validation("cursor", "Cursor is invalid");
  }
  return { section, textQuestionId, limit, cursor };
}

function canonicalBase64Url(raw: string): Buffer {
  const decoded = Buffer.from(raw, "base64url");
  if (decoded.toString("base64url") !== raw) throw new Error("Invalid cursor segment");
  return decoded;
}

function sealCursor(payload: CursorPayload): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", cursorKey, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, ciphertext, tag].map(part => part.toString("base64url")).join(".");
}

function openCursor(token: string): CursorPayload {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid cursor");
    const iv = canonicalBase64Url(parts[0]);
    const ciphertext = canonicalBase64Url(parts[1]);
    const tag = canonicalBase64Url(parts[2]);
    if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) throw new Error("Invalid cursor");
    const decipher = createDecipheriv("aes-256-gcm", cursorKey, iv);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    const parsed: unknown = JSON.parse(plaintext);
    if (typeof parsed !== "object" || parsed === null) throw new Error("Invalid cursor");
    const value = parsed as Partial<CursorPayload>;
    if (value.version !== 1 ||
        !Number.isSafeInteger(value.userId) ||
        !Number.isSafeInteger(value.surveyId) ||
        !(value.section === "all" || value.section === "unassigned" ||
          (typeof value.section === "number" && Number.isSafeInteger(value.section))) ||
        !Number.isSafeInteger(value.textQuestionId) ||
        !Number.isSafeInteger(value.limit) ||
        !Number.isSafeInteger(value.afterId) ||
        !Number.isSafeInteger(value.watermarkId) ||
        !Number.isSafeInteger(value.expiresAt)) {
      throw new Error("Invalid cursor");
    }
    return value as CursorPayload;
  } catch {
    throw validation("cursor", "Cursor is invalid or expired");
  }
}

function sectionResponseWhere(surveyId: number, section: SectionFilter): Prisma.ResponseWhereInput {
  if (section === "all") return { surveyId };
  if (section === "unassigned") return { surveyId, sectionIdAtSubmission: null };
  return { surveyId, sectionIdAtSubmission: section };
}

export async function readSurveyAnalysis(
  userId: number,
  surveyId: number,
  originalUrl: string
): Promise<{ available: false } | { available: true; analysis: AnalysisResult }> {
  const prisma = getPrisma();
  return prisma.$transaction(async tx => {
    const survey = await tx.survey.findFirst({
      where: { id: surveyId, ownerId: userId },
      select: {
        id: true,
        status: true,
        mode: true,
        courseId: true,
        questions: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
          include: { options: { orderBy: [{ position: "asc" }, { id: "asc" }] } }
        }
      }
    });
    if (!survey) throw new ApiError(404, "NOT_FOUND", "Survey not found");
    if (survey.mode !== "IDENTIFIED") return { available: false as const };

    const query = parseQuery(originalUrl);
    const sections = await tx.courseSection.findMany({
      where: { courseId: survey.courseId },
      select: { id: true, label: true },
      orderBy: [{ label: "asc" }, { id: "asc" }]
    });
    if (typeof query.section === "number" && !sections.some(section => section.id === query.section)) {
      throw validation("section", "Choose a section in this survey's course");
    }

    const textQuestions = survey.questions
      .filter(question => question.type === "TEXT")
      .map(question => ({ id: question.id, position: question.position, prompt: question.prompt }));
    if (query.textQuestionId !== null && !textQuestions.some(question => question.id === query.textQuestionId)) {
      throw validation("textQuestionId", "Choose a TEXT question in this survey");
    }
    const selectedTextQuestionId = query.textQuestionId ?? textQuestions[0]?.id ?? null;
    if (query.cursor !== null && selectedTextQuestionId === null) {
      throw validation("cursor", "A text question is required for pagination");
    }

    const responseWhere = sectionResponseWhere(survey.id, query.section);
    const answerWhere: Prisma.AnswerWhereInput = {
      question: { surveyId: survey.id },
      response: responseWhere
    };
    const responseCount = await tx.response.count({ where: responseWhere });
    const [rows, selections, responseRate] = await Promise.all([
      tx.answer.findMany({
        where: answerWhere,
        select: { id: true, questionId: true, ratingValue: true, optionId: true, textValue: true }
      }),
      tx.answerSelectedOption.findMany({
        where: { answer: answerWhere },
        select: { answerId: true, optionId: true }
      }),
      currentRosterRate(tx, survey.id, survey.courseId)
    ]);

    const selectedOptions = new Map<number, number[]>();
    for (const { answerId, optionId } of selections) {
      const optionIds = selectedOptions.get(answerId);
      if (optionIds) optionIds.push(optionId);
      else selectedOptions.set(answerId, [optionId]);
    }
    const summary = summarize(
      survey.questions,
      rows.map(row => ({ ...row, optionIds: selectedOptions.get(row.id) })),
      responseCount
    );

    let textValues: string[] = [];
    let nextCursor: string | null = null;
    if (selectedTextQuestionId !== null) {
      const textWhere: Prisma.AnswerWhereInput = {
        questionId: selectedTextQuestionId,
        textValue: { not: null },
        response: responseWhere
      };
      let afterId = 0;
      let watermarkId: number;
      if (query.cursor === null) {
        const maximum = await tx.answer.aggregate({ where: textWhere, _max: { id: true } });
        watermarkId = maximum._max.id ?? 0;
      } else {
        const cursor = openCursor(query.cursor);
        if (cursor.userId !== userId ||
            cursor.surveyId !== survey.id ||
            cursor.section !== query.section ||
            cursor.textQuestionId !== selectedTextQuestionId ||
            cursor.limit !== query.limit ||
            cursor.expiresAt <= Date.now()) {
          throw validation("cursor", "Cursor does not match this analysis selection or has expired");
        }
        afterId = cursor.afterId;
        watermarkId = cursor.watermarkId;
      }
      const pageRows = watermarkId === 0 ? [] : await tx.answer.findMany({
        where: { ...textWhere, id: { gt: afterId, lte: watermarkId } },
        select: { id: true, textValue: true },
        orderBy: { id: "asc" },
        take: query.limit + 1
      });
      const page = pageRows.slice(0, query.limit);
      textValues = page.flatMap(row => row.textValue === null ? [] : [row.textValue]);
      if (pageRows.length > query.limit && page.length > 0) {
        nextCursor = sealCursor({
          version: 1,
          userId,
          surveyId: survey.id,
          section: query.section,
          textQuestionId: selectedTextQuestionId,
          limit: query.limit,
          afterId: page[page.length - 1].id,
          watermarkId,
          expiresAt: Date.now() + cursorLifetimeMs
        });
      }
    }

    return {
      available: true as const,
      analysis: {
        selection: { section: query.section, textQuestionId: selectedTextQuestionId, limit: query.limit },
        sections,
        summary: {
          surveyId: survey.id,
          status: survey.status,
          responseCount: summary.responseCount,
          responseRate,
          questions: summary.questions
        },
        textQuestions,
        selectedTextQuestionId,
        textPage: { values: textValues, nextCursor }
      }
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
}
