import { expect, test } from "@playwright/test";
import { seedPassword, signIn } from "./helpers";

type MockAnalysis = {
  analysis: {
    selection: { section: string | number; textQuestionId: number; limit: number };
    sections: Array<{ id: number; label: string }>;
    summary: {
      surveyId: number;
      status: string;
      responseCount: number;
      responseRate: { respondedEligible: number; eligible: number; percent: number | null };
      questions: Array<{ questionId: number; prompt: string; type: "TEXT"; text: { answeredCount: number } }>;
    };
    textQuestions: Array<{ id: number; position: number; prompt: string }>;
    selectedTextQuestionId: number;
    textPage: { values: string[]; nextCursor: string | null };
  };
};

function analysis(surveyId: number, section: string | number, values: string[], nextCursor: string | null): MockAnalysis {
  return {
    analysis: {
      selection: { section, textQuestionId: 90, limit: 25 },
      sections: [{ id: 11, label: "Section A" }, { id: 22, label: "Section B" }],
      summary: {
        surveyId,
        status: "CLOSED",
        responseCount: values.length ? 1 : 0,
        responseRate: { respondedEligible: 1, eligible: 2, percent: 50 },
        questions: [{ questionId: 90, prompt: "What helped?", type: "TEXT", text: { answeredCount: values.length } }]
      },
      textQuestions: [{ id: 90, position: 1, prompt: "What helped?" }],
      selectedTextQuestionId: 90,
      textPage: { values, nextCursor }
    }
  };
}

test("TEST-266 a seeded owner uses section filters, safe text, stale-response guards, retry and keyboard pagination at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page.getByRole("heading", { name: "Your surveys" })).toBeVisible();

  const seededSurvey = page.getByRole("link", { name: "Week 1 pulse", exact: true });
  await expect(seededSurvey).toBeVisible();
  const href = await seededSurvey.getAttribute("href");
  const match = href?.match(/^\/owner\/surveys\/(\d+)$/);
  expect(match, "seeded Week 1 pulse link must identify a survey").not.toBeNull();
  const surveyId = Number(match![1]);

  let releaseSectionA!: () => void;
  let signalSectionA!: () => void;
  const sectionAStarted = new Promise<void>(resolve => { signalSectionA = resolve; });
  const sectionARelease = new Promise<void>(resolve => { releaseSectionA = resolve; });
  let unassignedAttempts = 0;

  await page.route(/\/api\/owner\/surveys\/\d+\/analysis/, async route => {
    const url = new URL(route.request().url());
    const section = url.searchParams.get("section") ?? "all";
    const cursor = url.searchParams.get("cursor");

    if (cursor) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(analysis(surveyId, section, ["continued value"], null))
      });
      return;
    }
    if (section === "11") {
      signalSectionA();
      await sectionARelease;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(analysis(surveyId, 11, ["stale Section A response"], null))
      }).catch(() => undefined);
      return;
    }
    if (section === "22") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(analysis(surveyId, 22, ["current Section B response"], null))
      });
      return;
    }
    if (section === "unassigned" && unassignedAttempts++ === 0) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: { code: "INTERNAL_ERROR", message: "Analysis is temporarily unavailable." } })
      });
      return;
    }
    if (section === "unassigned") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(analysis(surveyId, section, ["Unassigned response"], null))
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(analysis(surveyId, "all", ["<img src=x onerror=alert(1)>"], "opaque-next"))
    });
  });

  await page.goto("/owner/surveys/" + surveyId + "/summary");
  const sectionSelect = page.getByLabel("Section");
  await expect(sectionSelect).toBeVisible();
  await expect(page.getByLabel("Text question")).toBeVisible();
  await expect(page.getByText("<img src=x onerror=alert(1)>", { exact: true })).toBeVisible();

  await sectionSelect.selectOption("11");
  await sectionAStarted;
  await expect(page.getByRole("status")).toContainText("Loading analysis");
  await sectionSelect.selectOption("22");
  await expect(page.getByText("current Section B response", { exact: true })).toBeVisible();
  releaseSectionA();
  await expect(page.getByText("stale Section A response", { exact: true })).toHaveCount(0);

  await sectionSelect.selectOption("unassigned");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByText("current Section B response", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Unassigned response", { exact: true })).toBeVisible();

  await sectionSelect.selectOption("all");
  const unsafeValue = page.getByText("<img src=x onerror=alert(1)>", { exact: true });
  await expect(unsafeValue).toBeVisible();
  expect(await unsafeValue.evaluate(element => element.tagName)).not.toBe("IMG");
  await expect(page.getByText("Unassigned response", { exact: true })).toHaveCount(0);

  const loadMore = page.getByRole("button", { name: "Load more" });
  await expect(loadMore).toBeVisible();
  await loadMore.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("continued value", { exact: true })).toBeVisible();

  await page.unroute(/\/api\/owner\/surveys\/\d+\/analysis/);
  await page.goto("/owner/surveys/new");
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill("F13 anonymous suppression integration");
  await page.getByLabel("Question 1 text").fill("Rate this class");
  await page.getByRole("radio", { name: /^Anonymous/ }).check();
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  const anonymousSurvey = new URL(page.url()).pathname.match(/\/(\d+)$/);
  expect(anonymousSurvey).not.toBeNull();

  await page.goto(`/owner/surveys/${anonymousSurvey![1]}/summary`);
  await expect(page.getByRole("status")).toContainText("Anonymous results are available after five submissions.");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByLabel(/Response count:/)).toHaveCount(0);
});

test("TEST-266 identified analysis fallback keeps its error visible and retry loads the analysis", async ({ page }) => {
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  const surveyLink = page.getByRole("link", { name: "Week 1 pulse", exact: true });
  await expect(surveyLink).toBeVisible();
  const href = await surveyLink.getAttribute("href");
  const match = href?.match(/^\/owner\/surveys\/(\d+)$/);
  expect(match, "seeded owner survey link must identify a survey").not.toBeNull();
  const surveyId = Number(match![1]);

  const requests: Array<{ phase: "initial" | "retry"; section: string | null; cursor: string | null }> = [];
  let retryPhase = false;
  const analysisPath = "/api/owner/surveys/" + surveyId + "/analysis";
  const summaryPath = "/api/owner/surveys/" + surveyId + "/summary";
  await page.route("**" + analysisPath + "*", async route => {
    const url = new URL(route.request().url());
    requests.push({
      phase: retryPhase ? "retry" : "initial",
      section: url.searchParams.get("section"),
      cursor: url.searchParams.get("cursor")
    });
    if (!retryPhase) {
      await route.fulfill({ status: 503, json: {
        error: { code: "SERVICE_UNAVAILABLE", message: "Analysis service temporarily unavailable" }
      } });
      return;
    }
    await route.fulfill({ status: 200, json: analysis(surveyId, "all", ["Recovered identified text answer"], null) });
  });
  await page.route("**" + summaryPath, route => route.fulfill({
    status: 200,
    json: { summary: {
      surveyId,
      status: "CLOSED",
      mode: "IDENTIFIED",
      responseCount: 1,
      responseRate: { respondedEligible: 1, eligible: 2, percent: 50 },
      questions: []
    } }
  }));

  const initialAnalysisFailure = page.waitForResponse(
    response => new URL(response.url()).pathname === analysisPath && response.status() === 503
  );
  const fallbackSummary = page.waitForResponse(
    response => new URL(response.url()).pathname === summaryPath && response.status() === 200
  );
  await page.goto("/owner/surveys/" + surveyId + "/summary");
  await Promise.all([initialAnalysisFailure, fallbackSummary]);
  await expect(page.getByLabel("Response count: 1")).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("Analysis service temporarily unavailable");

  retryPhase = true;
  const retryResponse = page.waitForResponse(
    response => new URL(response.url()).pathname === analysisPath && response.status() === 200
  );
  const retryButton = page.getByRole("button", { name: "Retry", exact: true });
  await retryButton.focus();
  await retryButton.press("Enter");
  await retryResponse;
  await expect(page.getByText("Recovered identified text answer", { exact: true })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(requests.some(request => request.phase === "initial" && request.section === "all" && request.cursor === null)).toBe(true);
  expect(requests.at(-1)).toEqual({ phase: "retry", section: "all", cursor: null });
});

test("TEST-266 retries transient pages with the same cursor and refreshes the first page after cursor rejection", async ({ page }) => {
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  const surveyLink = page.getByRole("link", { name: "Week 1 pulse", exact: true });
  await expect(surveyLink).toBeVisible();
  const href = await surveyLink.getAttribute("href");
  const match = href?.match(/^\/owner\/surveys\/(\d+)$/);
  expect(match, "seeded owner survey link must identify a survey").not.toBeNull();
  const surveyId = Number(match![1]);

  const requests: Array<{ section: string | null; cursor: string | null }> = [];
  let sectionPageRequests = 0;
  let transientCursorRequests = 0;
  await page.route("**/api/owner/surveys/" + surveyId + "/analysis*", async route => {
    const url = new URL(route.request().url());
    const section = url.searchParams.get("section");
    const cursor = url.searchParams.get("cursor");
    requests.push({ section, cursor });

    if (cursor === "transient-cursor") {
      transientCursorRequests += 1;
      if (transientCursorRequests === 1) {
        await route.fulfill({ status: 503, json: {
          error: { code: "SERVICE_UNAVAILABLE", message: "Analysis page temporarily unavailable" }
        } });
      } else {
        await route.fulfill({
          status: 200,
          json: analysis(surveyId, "11", ["Section A continuation"], "expired-cursor")
        });
      }
      return;
    }
    if (cursor === "expired-cursor") {
      await route.fulfill({ status: 400, json: {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check the analysis filters",
          details: [{ field: "cursor", message: "Cursor is invalid or expired" }]
        }
      } });
      return;
    }
    if (section === "11") {
      sectionPageRequests += 1;
      await route.fulfill({
        status: 200,
        json: analysis(surveyId, "11", [
          sectionPageRequests === 1 ? "Section A first page" : "Section A refreshed first page"
        ], sectionPageRequests === 1 ? "transient-cursor" : null)
      });
      return;
    }
    await route.fulfill({ status: 200, json: analysis(surveyId, "all", [], null) });
  });

  await page.goto("/owner/surveys/" + surveyId + "/summary");
  await page.getByLabel("Section").selectOption("11");
  await expect(page.getByText("Section A first page", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Load more" }).click();
  await expect(page.getByRole("alert")).toContainText("Analysis page temporarily unavailable");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByText("Section A continuation", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Load more" }).click();
  await expect(page.getByRole("alert")).toContainText("Check the analysis filters");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByText("Section A refreshed first page", { exact: true })).toBeVisible();
  await expect(page.getByText("Section A first page", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Section A continuation", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveCount(0);
  const filteredRequests = requests.filter(request => request.section === "11");
  expect(filteredRequests).toEqual([
    { section: "11", cursor: null },
    { section: "11", cursor: "transient-cursor" },
    { section: "11", cursor: "transient-cursor" },
    { section: "11", cursor: "expired-cursor" },
    { section: "11", cursor: null }
  ]);
  const unfilteredRequests = requests.filter(request => request.section === "all");
  expect(unfilteredRequests.length).toBeGreaterThan(0);
  expect(unfilteredRequests.every(request => request.cursor === null)).toBe(true);
});
