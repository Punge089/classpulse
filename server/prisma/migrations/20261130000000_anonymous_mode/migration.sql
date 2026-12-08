-- AlterEnum
ALTER TYPE "SurveyMode" ADD VALUE 'ANONYMOUS';

-- CreateTable
CREATE TABLE "AnonymousParticipation" (
    "surveyId" INTEGER NOT NULL,
    "respondentId" INTEGER NOT NULL,

    CONSTRAINT "AnonymousParticipation_pkey" PRIMARY KEY ("surveyId","respondentId")
);

-- CreateTable
CREATE TABLE "AnonymousAnswerBatch" (
    "id" UUID NOT NULL,
    "surveyId" INTEGER NOT NULL,

    CONSTRAINT "AnonymousAnswerBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnonymousAnswer" (
    "batchId" UUID NOT NULL,
    "surveyId" INTEGER NOT NULL,
    "questionId" INTEGER NOT NULL,
    "questionType" "QuestionType" NOT NULL,
    "ratingValue" INTEGER,
    "optionId" INTEGER,
    "textValue" VARCHAR(500),

    CONSTRAINT "AnonymousAnswer_pkey" PRIMARY KEY ("batchId","questionId")
);

-- CreateTable
CREATE TABLE "AnonymousAnswerSelectedOption" (
    "batchId" UUID NOT NULL,
    "questionId" INTEGER NOT NULL,
    "questionType" "QuestionType" NOT NULL DEFAULT 'MULTI_CHOICE',
    "optionId" INTEGER NOT NULL,

    CONSTRAINT "AnonymousAnswerSelectedOption_pkey" PRIMARY KEY ("batchId","questionId","optionId")
);

-- CreateIndex
CREATE INDEX "AnonymousParticipation_respondentId_surveyId_idx" ON "AnonymousParticipation"("respondentId", "surveyId");

-- CreateIndex
CREATE INDEX "AnonymousAnswerBatch_surveyId_idx" ON "AnonymousAnswerBatch"("surveyId");

-- CreateIndex
CREATE UNIQUE INDEX "AnonymousAnswerBatch_id_surveyId_key" ON "AnonymousAnswerBatch"("id", "surveyId");

-- CreateIndex
CREATE INDEX "AnonymousAnswer_surveyId_questionId_idx" ON "AnonymousAnswer"("surveyId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "AnonymousAnswer_batchId_questionId_questionType_key" ON "AnonymousAnswer"("batchId", "questionId", "questionType");

-- CreateIndex
CREATE UNIQUE INDEX "Question_id_surveyId_type_key" ON "Question"("id", "surveyId", "type");

-- AddForeignKey
ALTER TABLE "AnonymousParticipation" ADD CONSTRAINT "AnonymousParticipation_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "Survey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousParticipation" ADD CONSTRAINT "AnonymousParticipation_respondentId_fkey" FOREIGN KEY ("respondentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswerBatch" ADD CONSTRAINT "AnonymousAnswerBatch_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "Survey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswer" ADD CONSTRAINT "AnonymousAnswer_batchId_surveyId_fkey" FOREIGN KEY ("batchId", "surveyId") REFERENCES "AnonymousAnswerBatch"("id", "surveyId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswer" ADD CONSTRAINT "AnonymousAnswer_questionId_surveyId_questionType_fkey" FOREIGN KEY ("questionId", "surveyId", "questionType") REFERENCES "Question"("id", "surveyId", "type") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswer" ADD CONSTRAINT "AnonymousAnswer_optionId_questionId_fkey" FOREIGN KEY ("optionId", "questionId") REFERENCES "QuestionOption"("id", "questionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswerSelectedOption" ADD CONSTRAINT "AnonymousAnswerSelectedOption_batchId_questionId_questionT_fkey" FOREIGN KEY ("batchId", "questionId", "questionType") REFERENCES "AnonymousAnswer"("batchId", "questionId", "questionType") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnonymousAnswerSelectedOption" ADD CONSTRAINT "AnonymousAnswerSelectedOption_optionId_questionId_fkey" FOREIGN KEY ("optionId", "questionId") REFERENCES "QuestionOption"("id", "questionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- The composite question foreign key above binds this discriminator to the saved question type.
ALTER TABLE "AnonymousAnswer" ADD CONSTRAINT "AnonymousAnswer_value_matches_type" CHECK (
  CASE "questionType"
    WHEN 'RATING' THEN "ratingValue" IS NOT NULL AND "ratingValue" BETWEEN 1 AND 5
      AND "optionId" IS NULL AND "textValue" IS NULL
    WHEN 'SINGLE_CHOICE' THEN "ratingValue" IS NULL AND "optionId" IS NOT NULL AND "textValue" IS NULL
    WHEN 'TEXT' THEN "ratingValue" IS NULL AND "optionId" IS NULL
      AND "textValue" IS NOT NULL AND btrim("textValue") <> ''
    WHEN 'MULTI_CHOICE' THEN "ratingValue" IS NULL AND "optionId" IS NULL AND "textValue" IS NULL
    ELSE false
  END
);

ALTER TABLE "AnonymousAnswerSelectedOption" ADD CONSTRAINT "AnonymousAnswerSelectedOption_multi_choice_only"
  CHECK ("questionType" = 'MULTI_CHOICE');
