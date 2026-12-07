// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi, type Mock } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ApiClientError, apiFetch } from "../src/api";
import { SurveyDetailPage } from "../src/pages/owner/SurveyDetailPage";
import { AnswerSurveyPage } from "../src/pages/respondent/AnswerSurveyPage";

// D2 verification addition (#153): F-08 TEST-192 client behavior on the unchanged implementation.
vi.mock("../src/api", async importOriginal => ({
  ...await importOriginal<typeof import("../src/api")>(), apiFetch: vi.fn()
}));
const fetchMock = vi.mocked(apiFetch) as unknown as Mock<(path: string, init?: RequestInit) => Promise<unknown>>;

const originalZone = process.env.TZ;
beforeAll(() => { process.env.TZ = "Asia/Bangkok"; });
afterAll(() => { process.env.TZ = originalZone; });

const draft = {
  id: 1, courseId: 1, courseCode: "CPE334", title: "Deadline feedback", description: null,
  mode: "IDENTIFIED", status: "DRAFT", statusVersion: 0, publishedAt: null, closedAt: null,
  createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z",
  closesAt: "2030-11-28T17:00:00.000Z", sectionIds: [], questions: []
};

function ownerPage() {
  return render(<MemoryRouter initialEntries={["/owner/surveys/1"]}>
    <Routes><Route path="/owner/surveys/:id" element={<SurveyDetailPage />} /></Routes>
  </MemoryRouter>);
}

function routeOwner(schedule: (init?: RequestInit) => Promise<unknown>) {
  fetchMock.mockImplementation(async (path, init) => {
    if (path.endsWith("/schedule")) return schedule(init);
    if (path.includes("/lifecycle")) return { events: [], nextCursor: null };
    if (path.startsWith("/api/owner/courses")) return { courses: [{ id: 1, code: "CPE334", title: "Course", sections: [] }] };
    return { survey: draft };
  });
}

const scheduleCalls = () => fetchMock.mock.calls.filter(([path]) => path.endsWith("/schedule"));
const input = () => screen.getByLabelText("Closing time") as HTMLInputElement;

beforeEach(() => { fetchMock.mockReset(); });
afterEach(cleanup);

test("TEST-192 Bangkok local input round-trips across the UTC day boundary and persists after reload", async () => {
  let saved = draft;
  routeOwner(async init => {
    const body = JSON.parse(String(init?.body));
    saved = { ...draft, closesAt: body.closesAt, updatedAt: "2026-11-01T00:00:00.001Z" };
    return { survey: saved };
  });
  const user = userEvent.setup();
  const view = ownerPage();
  await waitFor(() => expect(input().value).toBe("2030-11-29T00:00"));
  expect(screen.getByText(/Local time \(Asia\/Bangkok\)/)).toBeTruthy();

  await user.clear(input());
  await user.type(input(), "2030-11-29T06:30");
  await user.click(screen.getByRole("button", { name: "Save closing time" }));
  await waitFor(() => expect(scheduleCalls()).toHaveLength(1));
  expect(scheduleCalls()[0][1]).toEqual({
    method: "PUT", body: JSON.stringify({ closesAt: "2030-11-28T23:30:00.000Z", expectedUpdatedAt: draft.updatedAt })
  });
  await waitFor(() => expect(screen.getByText("Saved closing time:").querySelector("time")?.getAttribute("dateTime"))
    .toBe("2030-11-28T23:30:00.000Z"));
  expect(input().value).toBe("2030-11-29T06:30");

  view.unmount();
  fetchMock.mockImplementation(async path => path.includes("/lifecycle") ? { events: [], nextCursor: null }
    : path.startsWith("/api/owner/courses") ? { courses: [] } : { survey: saved });
  ownerPage();
  await waitFor(() => expect(input().value).toBe("2030-11-29T06:30"));
});

test("TEST-192 clear sends null, while cancel restores the saved value without a request", async () => {
  routeOwner(async init => ({ survey: { ...draft, closesAt: JSON.parse(String(init?.body)).closesAt, updatedAt: "2026-11-01T00:00:00.002Z" } }));
  const user = userEvent.setup();
  ownerPage();
  await waitFor(() => expect(input().value).toBe("2030-11-29T00:00"));

  await user.clear(input());
  await user.type(input(), "2031-01-01T08:00");
  await user.click(screen.getByRole("button", { name: "Cancel closing time" }));
  expect(input().value).toBe("2030-11-29T00:00");
  expect(scheduleCalls()).toHaveLength(0);

  await user.click(screen.getByRole("button", { name: "Clear closing time" }));
  expect(input().value).toBe("");
  await user.click(screen.getByRole("button", { name: "Save closing time" }));
  await waitFor(() => expect(scheduleCalls()).toHaveLength(1));
  expect(JSON.parse(String(scheduleCalls()[0][1]?.body))).toEqual({ closesAt: null, expectedUpdatedAt: draft.updatedAt });
  expect(await screen.findByText("No closing time set.")).toBeTruthy();
});

test("TEST-192 400, 409 stale, network and pending states keep the input and never resubmit automatically", async () => {
  let reply: () => Promise<unknown> = async () => {
    throw new ApiClientError(400, "VALIDATION_ERROR", "Check the closing time", [{ field: "closesAt", message: "Synthetic closing time rejection" }]);
  };
  routeOwner(() => reply());
  const user = userEvent.setup();
  ownerPage();
  await waitFor(() => expect(input().value).toBe("2030-11-29T00:00"));
  await user.clear(input());
  await user.type(input(), "2031-02-01T09:15");
  const save = () => screen.getByRole("button", { name: "Save closing time" });

  await user.click(save());
  expect(await screen.findByText("Synthetic closing time rejection")).toBeTruthy();
  expect(input().value).toBe("2031-02-01T09:15");
  expect(input().getAttribute("aria-invalid")).toBe("true");

  reply = async () => { throw new TypeError("Failed to fetch"); };
  await user.click(save());
  expect(await screen.findByText("Could not save the closing time. Try again.")).toBeTruthy();
  expect(input().value).toBe("2031-02-01T09:15");

  let finish!: () => void;
  reply = () => new Promise((_, reject) => {
    finish = () => reject(new ApiClientError(409, "STALE_SURVEY", "The survey changed; reload and try again"));
  });
  await user.click(save());
  await waitFor(() => expect(save().hasAttribute("disabled")).toBe(true));
  expect(input().hasAttribute("disabled")).toBe(true);
  await user.click(save());
  expect(scheduleCalls()).toHaveLength(3);
  finish();
  expect(await screen.findByText("The survey changed; reload and try again")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Reload closing time" })).toBeTruthy();
  expect(save().hasAttribute("disabled")).toBe(true);
  expect(input().value).toBe("2031-02-01T09:15");
  expect(scheduleCalls()).toHaveLength(3);
});

test("TEST-192 an expired survey's stale form shows the server rejection once and locks resubmission", async () => {
  const expired = {
    id: 7, title: "Expired feedback", description: null, courseCode: "CPE334", mode: "IDENTIFIED", status: "PUBLISHED",
    closesAt: "2030-11-28T17:00:00.000Z",
    questions: [{ id: 70, position: 1, prompt: "Anything else?", type: "TEXT", required: false, options: [] }]
  };
  fetchMock.mockImplementation(async path => {
    if (path.endsWith("/responses")) throw new ApiClientError(409, "SURVEY_NOT_OPEN", "This survey is not open for responses");
    return { survey: expired };
  });
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/surveys/7"]}>
    <Routes><Route path="/surveys/:id" element={<AnswerSurveyPage />} /></Routes>
  </MemoryRouter>);
  expect(await screen.findByText(/Asia\/Bangkok/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByText("This survey is not open for responses")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Submit" }).hasAttribute("disabled")).toBe(true);
  await user.click(screen.getByRole("button", { name: "Submit" }));
  expect(fetchMock.mock.calls.filter(([path]) => path.endsWith("/responses"))).toHaveLength(1);
});
