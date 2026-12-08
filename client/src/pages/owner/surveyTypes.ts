export type SurveyStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export type SurveyMode = "IDENTIFIED" | "ANONYMOUS";
export type QuestionType = "RATING" | "SINGLE_CHOICE" | "TEXT" | "MULTI_CHOICE";

export interface Course {
  id: number;
  code: string;
  title: string;
  sections?: Array<{ id: number; code: string; label: string }>;
}

export interface SurveyListItem {
  id: number;
  title: string;
  status: SurveyStatus;
  courseCode: string;
  responseCount?: number;
  mode?: SurveyMode;
}

export interface SurveyQuestion {
  id: number;
  position: number;
  prompt: string;
  type: QuestionType;
  required: boolean;
  options: Array<{ id: number; position: number; label: string }>;
}

export interface SurveyDetail {
  id: number;
  courseId: number;
  courseCode: string;
  title: string;
  description: string | null;
  mode: SurveyMode;
  status: SurveyStatus;
  publishedAt: string | null;
  statusVersion: number;
  closedAt: string | null;
  closesAt?: string | null;
  createdAt: string;
  updatedAt: string;
  questions: SurveyQuestion[];
  sectionIds?: number[];
}

export interface SurveyLifecycleEvent {
  id: number;
  version: number;
  action: "PUBLISH" | "CLOSE" | "REOPEN";
  fromStatus: SurveyStatus;
  toStatus: SurveyStatus;
  reason: string | null;
  occurredAt: string;
  previousClosedAt: string | null;
}
