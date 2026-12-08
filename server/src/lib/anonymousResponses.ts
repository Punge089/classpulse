import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { ValidatedAnswer, ValidationQuestion } from "./responseValidation";

/** The caller holds the survey/admission locks and commits both stores together. */
export async function saveAnonymousResponse(
  tx: Prisma.TransactionClient,
  surveyId: number,
  respondentId: number,
  questions: readonly ValidationQuestion[],
  answers: readonly ValidatedAnswer[]
) {
  await tx.anonymousParticipation.create({ data: { surveyId, respondentId } });

  const batchId = randomUUID();
  await tx.anonymousAnswerBatch.create({ data: { id: batchId, surveyId } });
  const types = new Map(questions.map(question => [question.id, question.type]));
  if (answers.length) {
    await tx.anonymousAnswer.createMany({ data: answers.map(answer => ({
      batchId, surveyId, questionId: answer.questionId, questionType: types.get(answer.questionId)!,
      ratingValue: answer.ratingValue, optionId: answer.optionId, textValue: answer.textValue
    })) });
  }
  const selections = answers.flatMap(({ questionId, optionIds }) =>
    (optionIds ?? []).map(optionId => ({ batchId, questionId, optionId })));
  if (selections.length) await tx.anonymousAnswerSelectedOption.createMany({ data: selections });

  return { mode: "ANONYMOUS" as const, surveyId, submitted: true as const };
}
