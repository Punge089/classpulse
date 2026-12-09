import { Prisma } from "@prisma/client";
import { Router, type NextFunction, type Request, type RequestHandler, type Response } from "express";
import { saveAnonymousResponse } from "../lib/anonymousResponses";
import { ApiError } from "../lib/errors";
import { parseId } from "../lib/params";
import { validateAnswers } from "../lib/responseValidation";
import { scheduleAvailability } from "../lib/surveySchedule";
import { getPrisma } from "../prisma";

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>): RequestHandler {
  return (req, res, next: NextFunction) => {
    void handler(req, res).catch(next);
  };
}

const notFound = () => new ApiError(404, "NOT_FOUND", "Record not found");
type HistoryCursor = { submittedAt: Date; id: number } | { anonymousAfterSurveyId: number };
type HistoryQuery = { limit: number; cursor: HistoryCursor | null };

function invalidQuery(field: string, message: string): ApiError {
  return new ApiError(400, "VALIDATION_ERROR", "Invalid response history query", [{ field, message }]);
}

function queryField(key: string): string {
  if (key === "limit" || key.startsWith("limit[")) return "limit";
  if (key === "cursor" || key.startsWith("cursor[")) return "cursor";
  return key || "query";
}

function decodeQueryComponent(raw: string, field: string): string {
  try {
    return decodeURIComponent(raw.replace(/\+/g, " "));
  } catch {
    throw invalidQuery(field, "Query parameter encoding is malformed");
  }
}

function parseHistoryCursor(value: string): HistoryCursor {
  if (!value || value.length > 256 || !/^[A-Za-z0-9_-]+$/.test(value) || value.length % 4 === 1) {
    throw invalidQuery("cursor", "Cursor must be unpadded canonical base64url of at most 256 characters");
  }

  let decoded: string;
  try {
    const bytes = Buffer.from(value, "base64url");
    if (bytes.toString("base64url") !== value) throw new Error("noncanonical base64url");
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw invalidQuery("cursor", "Cursor encoding is invalid");
  }

  let payload: unknown;
  try {
    payload = JSON.parse(decoded) as unknown;
  } catch {
    throw invalidQuery("cursor", "Cursor payload is not valid JSON");
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw invalidQuery("cursor", "Cursor payload must contain submittedAt and id");
  }
  const keys = Object.keys(payload);
  if (keys.length === 1 && keys[0] === "anonymousAfterSurveyId") {
    const { anonymousAfterSurveyId } = payload as { anonymousAfterSurveyId: unknown };
    if (typeof anonymousAfterSurveyId !== "number" || !Number.isInteger(anonymousAfterSurveyId) ||
        anonymousAfterSurveyId < 0 || anonymousAfterSurveyId > 2147483647) {
      throw invalidQuery("cursor", "Anonymous page cursor is out of range");
    }
    return { anonymousAfterSurveyId };
  }
  if (keys.length !== 2 || !keys.includes("submittedAt") || !keys.includes("id")) {
    throw invalidQuery("cursor", "Cursor payload must contain exactly submittedAt and id");
  }

  const candidate = payload as { submittedAt?: unknown; id?: unknown };
  if (typeof candidate.submittedAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(candidate.submittedAt)) {
    throw invalidQuery("cursor", "submittedAt must be a canonical UTC timestamp with milliseconds");
  }
  const submittedAt = new Date(candidate.submittedAt);
  if (Number.isNaN(submittedAt.getTime()) || submittedAt.toISOString() !== candidate.submittedAt) {
    throw invalidQuery("cursor", "submittedAt must be a real canonical UTC timestamp");
  }
  if (typeof candidate.id !== "number" || !Number.isInteger(candidate.id) || candidate.id < 1 || candidate.id > 2147483647) {
    throw invalidQuery("cursor", "id must be a positive PostgreSQL Int");
  }
  return { submittedAt, id: candidate.id };
}

function parseHistoryQuery(originalUrl: string): HistoryQuery {
  const question = originalUrl.indexOf("?");
  const rawQuery = question < 0 ? "" : originalUrl.slice(question + 1);
  const values = new Map<string, string>();
  if (rawQuery) {
    for (const pair of rawQuery.split("&")) {
      const equals = pair.indexOf("=");
      const rawKey = equals < 0 ? pair : pair.slice(0, equals);
      let key: string;
      try {
        key = decodeURIComponent(rawKey.replace(/\+/g, " "));
      } catch {
        throw invalidQuery("query", "Query parameter name encoding is malformed");
      }
      const field = queryField(key);
      if (key !== "limit" && key !== "cursor") throw invalidQuery(field, "Unexpected query parameter");
      if (values.has(key)) throw invalidQuery(field, "Query parameter must not be repeated");
      const rawValue = equals < 0 ? "" : pair.slice(equals + 1);
      values.set(key, decodeQueryComponent(rawValue, field));
    }
  }

  const rawLimit = values.get("limit") ?? "20";
  if (!/^[1-9]\d*$/.test(rawLimit)) throw invalidQuery("limit", "limit must be an integer from 1 to 50");
  const limit = Number(rawLimit);
  if (!Number.isSafeInteger(limit) || limit > 50) throw invalidQuery("limit", "limit must be an integer from 1 to 50");
  const rawCursor = values.get("cursor");
  return { limit, cursor: rawCursor === undefined ? null : parseHistoryCursor(rawCursor) };
}

function encodeHistoryCursor(cursor: HistoryCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export const surveyResponsesRouter = Router();
export const responsesRouter = Router();

surveyResponsesRouter.post("/:surveyId/responses", asyncRoute(async (req, res) => {
  const surveyId = parseId(req.params.surveyId);
  const userId = req.user!.id;
  const prisma = getPrisma();
  try {
    const response = await prisma.$transaction(async tx => {
      const locked = await tx.$queryRaw<{ id: number }[]>`
        SELECT "id" FROM "Survey" WHERE "id" = ${surveyId} FOR UPDATE`;
      if (locked.length !== 1) throw notFound();
      const survey = await tx.survey.findUnique({
        where: { id: surveyId },
        select: {
          id: true,
          courseId: true,
          mode: true,
          status: true,
          closesAt: true,
          sectionTargets: { select: { sectionId: true } },
          questions: {
            orderBy: { position: "asc" },
            select: {
              id: true, type: true, required: true,
              options: { orderBy: { position: "asc" }, select: { id: true, position: true, label: true } }
            }
          }
        }
      });
      if (!survey) throw notFound();
      const [enrollment] = await tx.$queryRaw<{ sectionId: number | null }[]>`
        SELECT e."sectionId" FROM "Enrollment" e
        JOIN "User" u ON u."id" = e."userId"
        WHERE e."courseId" = ${survey.courseId} AND e."userId" = ${userId}
          AND u."isActive" = true AND u."role" = 'RESPONDENT'
        FOR UPDATE OF e`;
      if (!enrollment || (survey.sectionTargets.length > 0 &&
          !survey.sectionTargets.some(target => target.sectionId === enrollment.sectionId))) {
        throw new ApiError(403, "NOT_ELIGIBLE", "You are not eligible for this survey");
      }
      if (!scheduleAvailability(survey.status, survey.closesAt, new Date()).acceptingResponses) {
        throw new ApiError(409, "SURVEY_NOT_OPEN", "This survey is not open for responses");
      }

      const validated = validateAnswers(survey.questions, req.body);
      if (!validated.ok) {
        throw new ApiError(400, "VALIDATION_ERROR", "Please correct the answers", validated.details);
      }

      if (survey.mode === "ANONYMOUS") {
        return saveAnonymousResponse(tx, survey.id, userId, survey.questions, validated.value);
      }

      return tx.response.create({
        data: {
          surveyId: survey.id,
          respondentId: userId,
          sectionIdAtSubmission: enrollment.sectionId,
          answers: {
            create: validated.value.map(answer => ({
              questionId: answer.questionId,
              ...(answer.ratingValue === undefined ? {} : { ratingValue: answer.ratingValue }),
              ...(answer.optionId === undefined ? {} : { optionId: answer.optionId }),
              ...(answer.textValue === undefined ? {} : { textValue: answer.textValue }),
              ...(answer.optionIds === undefined ? {} : {
                selections: { create: answer.optionIds.map(optionId => ({ optionId })) }
              })
            }))
          }
        },
        select: { id: true, surveyId: true, submittedAt: true }
      });
    });
    res.status(201).json({ response });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "ALREADY_RESPONDED", "You have already submitted this survey");
    }
    throw error;
  }
}));

responsesRouter.get("/mine", asyncRoute(async (req, res) => {
  const { limit, cursor } = parseHistoryQuery(req.originalUrl);
  const respondentId = req.user!.id;
  const anonymousCursor = cursor && "anonymousAfterSurveyId" in cursor ? cursor : null;
  const history = await getPrisma().$transaction(async tx => {
    const where: Prisma.ResponseWhereInput = { respondentId, survey: { mode: "IDENTIFIED" } };
    if (cursor && "submittedAt" in cursor) {
      where.OR = [
        { submittedAt: { lt: cursor.submittedAt } },
        { submittedAt: cursor.submittedAt, id: { lt: cursor.id } }
      ];
    }
    const surveyFields = {
      title: true,
      status: true,
      course: { select: { code: true, title: true } }
    } as const;
    const rows = anonymousCursor ? [] : await tx.response.findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      select: { id: true, surveyId: true, submittedAt: true, survey: { select: surveyFields } }
    });
    const identified = rows.slice(0, limit).map(row => ({
      id: row.id,
      surveyId: row.surveyId,
      surveyTitle: row.survey.title,
      surveyStatus: row.survey.status,
      courseCode: row.survey.course.code,
      courseTitle: row.survey.course.title,
      submittedAt: row.submittedAt
    }));
    if (rows.length > limit) {
      const { id, submittedAt } = rows[limit - 1];
      return { responses: identified, nextCursor: encodeHistoryCursor({ submittedAt, id }) };
    }
    // Survey ID order describes the survey, not when this person submitted.
    const remaining = limit - identified.length;
    const after = anonymousCursor?.anonymousAfterSurveyId ?? 0;
    const markers = await tx.anonymousParticipation.findMany({
      where: { respondentId, surveyId: { gt: after }, survey: { mode: "ANONYMOUS" } },
      orderBy: { surveyId: "asc" },
      take: remaining + 1,
      select: { surveyId: true, survey: { select: surveyFields } }
    });
    const anonymous = markers.slice(0, remaining).map(({ surveyId, survey }) => ({
      mode: "ANONYMOUS" as const, surveyId, submitted: true,
      surveyTitle: survey.title, surveyStatus: survey.status,
      courseCode: survey.course.code, courseTitle: survey.course.title
    }));
    const nextCursor = markers.length > remaining
      ? encodeHistoryCursor({ anonymousAfterSurveyId: anonymous.at(-1)?.surveyId ?? after })
      : null;
    return { responses: [...identified, ...anonymous], nextCursor };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  res.json(history);
}));

responsesRouter.get("/:id", asyncRoute(async (req, res) => {
  const id = parseId(req.params.id);
  const response = await getPrisma().response.findFirst({
    where: { id, respondentId: req.user!.id, survey: { mode: "IDENTIFIED" } },
    include: {
      answers: {
        include: {
          question: { select: { position: true, prompt: true, type: true } },
          option: { select: { label: true } },
          selections: { orderBy: [{ option: { position: "asc" } }, { optionId: "asc" }], include: { option: { select: { label: true } } } }
        }
      }
    }
  });
  if (!response) throw notFound();

  res.json({
    response: {
      id: response.id,
      surveyId: response.surveyId,
      submittedAt: response.submittedAt,
      answers: [...response.answers]
        .sort((a, b) => a.question.position - b.question.position)
        .map(answer => ({
          questionId: answer.questionId,
          prompt: answer.question.prompt,
          type: answer.question.type,
          ...(answer.ratingValue === null ? {} : { ratingValue: answer.ratingValue }),
          ...(answer.optionId === null ? {} : { optionId: answer.optionId, optionLabel: answer.option?.label }),
          ...(answer.textValue === null ? {} : { textValue: answer.textValue }),
          ...(answer.selections.length === 0 ? {} : { selectedOptions: answer.selections.map(selection => ({
            optionId: selection.optionId, label: selection.option.label
          })) })
        }))
    }
  });
}));
