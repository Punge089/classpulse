import type { SurveyStatus } from "@prisma/client";
import { describe, expect, test } from "vitest";
import { nextSurveyUpdateTime, scheduleAvailability } from "../../src/lib/surveySchedule";

describe("F-08 availability at exact millisecond boundaries (AC-184)", () => {
  const deadline = new Date("2030-11-28T12:00:00.000Z");
  const at = (offset: number) => new Date(deadline.getTime() + offset);

  test("TEST-185 only PUBLISHED with a null or future deadline accepts responses, with a deterministic reason", () => {
    const cases: [SurveyStatus, Date | null, number, boolean, string | null][] = [
      ["PUBLISHED", deadline, -1, true, null],
      ["PUBLISHED", deadline, 0, false, "DEADLINE"],
      ["PUBLISHED", deadline, 1, false, "DEADLINE"],
      ["PUBLISHED", null, 0, true, null],
      ["DRAFT", deadline, -1, false, "NOT_PUBLISHED"],
      ["DRAFT", null, 0, false, "NOT_PUBLISHED"],
      ["CLOSED", deadline, -1, false, "MANUAL"],
      ["CLOSED", deadline, 1, false, "MANUAL"],
      ["CLOSED", null, 0, false, "MANUAL"]
    ];
    for (const [status, closesAt, offset, acceptingResponses, closureReason] of cases) {
      const label = `${status} ${closesAt?.toISOString() ?? "null"} ${offset}ms`;
      const result = scheduleAvailability(status, closesAt, at(offset));
      expect(result, label).toEqual({ closesAt, acceptingResponses, closureReason });
      expect(scheduleAvailability(status, closesAt, at(offset)), label).toEqual(result);
    }
  });

  test("TEST-185 update tokens advance by at least one millisecond even when the clock does not", () => {
    const previous = new Date("2030-11-28T12:00:00.000Z");
    expect(nextSurveyUpdateTime(previous, previous).getTime()).toBe(previous.getTime() + 1);
    expect(nextSurveyUpdateTime(previous, new Date(previous.getTime() - 5)).getTime()).toBe(previous.getTime() + 1);
    expect(nextSurveyUpdateTime(previous, new Date(previous.getTime() + 10)).getTime()).toBe(previous.getTime() + 10);
  });
});
