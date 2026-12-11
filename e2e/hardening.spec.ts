import { expect, test, type Locator, type Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { seedPassword, signIn } from "./helpers";

async function expectWithinViewport(page: Page, controls: Locator[]): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  }), { message: "document horizontal overflow in CSS pixels" }).toBeLessThanOrEqual(1);

  const width = await page.evaluate(() => document.documentElement.clientWidth);
  for (const control of controls) {
    await expect(control).toBeVisible();
    const box = await control.boundingBox();
    if (!box) throw new Error("Expected the visible control to have a bounding box");
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
  }
}

for (const width of [375, 1280]) {
  test(`TEST-285 owner can sign in and save a long titled draft at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/login");
    const email = page.getByLabel("Email");
    const password = page.getByLabel("Password");
    const signIn = page.getByRole("button", { name: "Sign in" });
    await expectWithinViewport(page, [email, password, signIn]);

    await email.fill("ann.lee@classpulse.test");
    await password.fill(seedPassword());
    await password.press("Tab");
    await expect(signIn).toBeFocused();
    await signIn.press("Enter");
    await expect(page).toHaveURL(/\/owner$/);
    await expect(page.getByRole("heading", { name: "Your surveys" })).toBeVisible();
    await page.getByRole("link", { name: "New survey" }).click();

    const title = `Feedback on practical exercises, project supervision and assessment instructions for this semester ${width}px`;
    const course = page.getByLabel("Course", { exact: true });
    const titleInput = page.getByLabel("Title", { exact: true });
    const prompt = page.getByLabel("Question 1 text");
    const create = page.getByRole("button", { name: "Create survey" });
    await course.selectOption({ label: "CPE334 — Software Engineering" });
    await titleInput.fill(title);
    await prompt.fill("How well did the assignment instructions explain the assessment criteria?");
    await expectWithinViewport(page, [course, titleInput, prompt, create]);
    await create.click();

    await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
    const heading = page.getByRole("heading", { name: title, exact: true });
    await expectWithinViewport(page, [heading, page.getByRole("button", { name: "Publish" })]);
    await page.reload();
    await expect(heading).toBeVisible();
  });
}

const surveyLists = [
  {
    role: "owner", account: "ann.lee@classpulse.test", url: /\/owner$/,
    api: "**/api/owner/surveys", heading: "Your surveys", loading: "Loading your surveys…",
    empty: "No surveys yet — create your first one."
  },
  {
    role: "respondent", account: "student1@classpulse.test", url: /\/surveys$/,
    api: "**/api/surveys", heading: "Available surveys", loading: "Loading available surveys…",
    empty: "No surveys available right now."
  }
];

for (const list of surveyLists) {
  test(`TEST-286 ${list.role} list presents loading, empty and API failure at 375px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    let releaseResponse!: () => void;
    const pending = new Promise<void>(resolve => { releaseResponse = resolve; });
    await page.route(list.api, async route => {
      await pending;
      await route.fulfill({ json: { surveys: [] } });
    });
    try {
      await signIn(page, list.account, seedPassword());
      await expect(page).toHaveURL(list.url);
      const status = page.getByRole("status");
      await expect(status).toContainText(list.loading);
      await expect(page.getByText(list.empty)).toHaveCount(0);
      await expectWithinViewport(page, [page.getByRole("heading", { name: list.heading }), status]);
    } finally {
      releaseResponse();
    }

    await expectWithinViewport(page, [page.getByText(list.empty)]);
    await expect(page.getByRole("status")).toHaveCount(0);
    await page.unroute(list.api);
    await page.route(list.api, route => route.fulfill({
      status: 503,
      json: { error: { code: "SERVICE_UNAVAILABLE", message: "Survey service temporarily unavailable" } }
    }));
    await page.reload();
    const alert = page.getByRole("alert");
    await expect(alert).toHaveText("Survey service temporarily unavailable");
    await expectWithinViewport(page, [alert]);
    await expect(page.getByText(list.empty)).toHaveCount(0);
  });
}

test("TEST-287 respondent sees the mode and completes an identified form by keyboard at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  await page.getByRole("link", { name: "New survey" }).click();

  const title = "Keyboard survey validation";
  const question = "How clear were the assignment instructions?";
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Question 1 text").fill(question);
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  const surveyId = new URL(page.url()).pathname.split("/").at(-1);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  await page.goto("/surveys/" + surveyId);
  const notice = page.getByRole("note").filter({ hasText: "Identified survey" });
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await expect(notice).toHaveText("Identified survey — your name is stored with your answers");
  await expectWithinViewport(page, [notice, submit]);

  await submit.focus();
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  const alert = page.getByRole("alert");
  await expect(alert).toContainText(/Required question \d+ is missing/);
  await expectWithinViewport(page, [alert]);

  const firstRating = page.getByLabel("Rating 1 of 5");
  const secondRating = page.getByLabel("Rating 2 of 5");
  await firstRating.focus();
  await expect(firstRating).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(secondRating).toBeChecked();
  await expect(secondRating).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/responses\/\d+$/);
  await expectWithinViewport(page, [page.getByText("Thanks — your response is in.", { exact: true }),
    page.getByRole("link", { name: "Back to surveys" })]);
  await expect(page.getByText(question, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(question, { exact: true })).toBeVisible();
});

test("TEST-285 staged F-06 draft editor fits 375px and preserves save and cancel behavior", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  await page.getByRole("link", { name: "New survey" }).click();
  const initial = "How clear were the instructions?";
  const saved = "How clear were the assignment instructions and the feedback on your practical exercise?";
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill("Mobile draft changes");
  await page.getByLabel("Question 1 text").fill(initial);
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  await page.getByRole("link", { name: "Edit questions" }).click();

  const prompt = page.getByLabel("Question 1 text", { exact: true });
  const type = page.getByLabel("Question 1 type", { exact: true });
  const save = page.getByRole("button", { name: "Save questions" });
  const cancel = page.getByRole("link", { name: "Cancel and return" });
  await expect(prompt).toHaveValue(initial);
  await expectWithinViewport(page, [prompt, type, save, cancel]);
  await prompt.fill(saved);
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  await page.getByRole("link", { name: "Edit questions" }).click();
  await expect(prompt).toHaveValue(saved);
  await prompt.fill("Discard this change");
  await cancel.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  await page.reload();
  await page.getByRole("link", { name: "Edit questions" }).click();
  await expect(prompt).toHaveValue(saved);
});

test("TEST-285 mobile can read an aggregate and a saved history detail", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  const title = "Mobile survey history and summary for the practical assessment";
  const prompt = "How clearly did the practical assessment and written feedback explain the next steps?";
  await page.getByRole("link", { name: "New survey" }).click();
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Question 1 text").fill(prompt);
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  const ownerDetail = new URL(page.url()).pathname;
  const surveyId = ownerDetail.split("/").at(-1);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published", { exact: true })).toBeVisible();
  await page.goto(ownerDetail + "/summary");
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Survey summary" }), page.getByText("No responses yet")]);

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  await page.goto("/surveys/" + surveyId);
  await page.getByLabel("Rating 4 of 5").locator("xpath=..").click();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page).toHaveURL(/\/responses\/\d+$/);
  await page.getByRole("link", { name: "My responses", exact: true }).click();
  const saved = page.getByRole("link", { name: title, exact: true });
  await expectWithinViewport(page, [saved]);
  await saved.click();
  await expect(page).toHaveURL(/\/my-responses\/\d+$/);
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Saved response" }), page.getByText(prompt, { exact: true })]);
  await page.screenshot({ path: testInfo.outputPath("mobile-identified-history.png"), fullPage: true });

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  await page.goto(ownerDetail + "/summary");
  await expectWithinViewport(page, [page.getByLabel("Response count: 1"), page.getByRole("heading", { name: prompt })]);
  await expect(page.getByText("4.00", { exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("mobile-owner-summary.png"), fullPage: true });
});

async function openOwnerDraft(page: Page, title: string) {
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  const catalog = await page.request.get("/api/owner/courses");
  expect(catalog.ok()).toBeTruthy();
  const { courses }: { courses: Array<{ id: number; code: string }> } = await catalog.json();
  const course = courses.find(course => course.code === "CPE334");
  expect(course).toBeDefined();
  const created = await page.request.post("/api/owner/surveys", { data: {
    courseId: course!.id,
    title,
    questions: [{ prompt: "How helpful were the detailed assignment instructions and practical exercises?", type: "RATING" }]
  } });
  expect(created.status()).toBe(201);
  const { survey }: { survey: { id: number } } = await created.json();
  return survey.id;
}

for (const width of [375, 1280]) {
  test(`TEST-285/286 owner deadline, audience and lifecycle controls remain usable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 812 });
    const surveyId = await openOwnerDraft(page, `Deadline and audience checks on a long survey title for ${width}px`);
    const path = `/owner/surveys/${surveyId}`;
    await page.route("**/api/owner/courses", route => route.fulfill({
      status: 503, json: { error: { code: "SERVICE_UNAVAILABLE", message: "Sections temporarily unavailable" } }
    }));
    await page.goto(path);

    const detail = page.getByRole("heading", { name: /Deadline and audience checks/ });
    const audience = page.getByRole("region", { name: "Survey audience" });
    const deadline = page.getByRole("region", { name: "Response deadline" });
    const history = page.getByRole("region", { name: "Lifecycle history" });
    const retry = audience.getByRole("button", { name: "Retry sections" });
    await expectWithinViewport(page, [detail, audience.getByRole("alert"), retry,
      history.getByText("No lifecycle events recorded for this version")]);
    await page.unroute("**/api/owner/courses");
    await retry.press("Enter");
    await expectWithinViewport(page, [audience.getByLabel("All sections"), audience.getByText("This course has no sections.")]);
    await expect(audience.getByLabel("Selected sections")).toBeDisabled();

    const time = deadline.getByLabel("Closing time", { exact: true });
    const save = deadline.getByRole("button", { name: "Save closing time" });
    await expectWithinViewport(page, [time, save]);
    const future = new Date();
    future.setDate(future.getDate() + 7);
    const localTime = new Date(future.getTime() - future.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    await time.fill(localTime);
    let releaseSchedule!: () => void;
    const heldSchedule = new Promise<void>(resolve => { releaseSchedule = resolve; });
    await page.route(`**/api${path}/schedule`, async route => {
      await heldSchedule;
      await route.fulfill({ status: 503, json: {
        error: { code: "SERVICE_UNAVAILABLE", message: "Schedule service temporarily unavailable" }
      } });
    }, { times: 1 });
    try {
      await save.press("Enter");
      await expect(save).toBeDisabled();
      await expect(time).toBeDisabled();
    } finally {
      releaseSchedule();
    }
    await expectWithinViewport(page, [deadline.getByRole("alert"), time, save]);
    await expect(time).toHaveValue(localTime);
    await save.press("Enter");
    await expect(deadline.getByText(/Saved closing time/)).toBeVisible();

    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(deadline.getByText("Close this survey before changing its deadline")).toBeVisible();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("button", { name: "Reopen", exact: true }).click();
    const reason = page.getByRole("textbox", { name: "Reason for reopening" });
    const confirm = page.getByRole("button", { name: "Confirm reopen" });
    await expectWithinViewport(page, [reason, confirm]);
    await reason.fill("short");
    await confirm.press("Enter");
    await expect(reason).toHaveAttribute("aria-invalid", "true");
    const validReason = "Open a second window for students completing the practical assessment.";
    await reason.fill(validReason);
    await confirm.press("Enter");
    await expectWithinViewport(page, [history.getByText(validReason), page.getByText("Published", { exact: true })]);
    await expect(page.getByRole("button", { name: "Close", exact: true })).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath(`candidate-owner-lifecycle-${width}.png`), fullPage: true });
  });
}

test("TEST-285/286 owner summary fits 375px during load, error and populated empty results", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const surveyId = await openOwnerDraft(page, "Responsive summary with no submitted responses");
  const path = `/owner/surveys/${surveyId}`;
  expect((await page.request.post(`/api${path}/publish`)).status()).toBe(200);
  let releaseAnalysis!: () => void;
  const heldAnalysis = new Promise<void>(resolve => { releaseAnalysis = resolve; });
  const analysisPattern = `**/api${path}/analysis*`;
  await page.route(analysisPattern, async route => {
    await heldAnalysis;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Analysis service temporarily unavailable" }
    } });
  });
  let summaryRequests = 0;
  await page.route(`**/api${path}/summary`, async route => {
    summaryRequests += 1;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Summary service temporarily unavailable" }
    } });
  });
  const summaryFailure = page.waitForResponse(response =>
    response.url().endsWith(`/api${path}/summary`) && response.status() === 503
  );
  try {
    await page.goto(`${path}/summary`);
    const heading = page.getByRole("heading", { name: "Survey summary" });
    const loading = page.getByRole("status");
    await expect(loading).toContainText("Loading analysis");
    await expectWithinViewport(page, [heading, loading]);
    await expect(page.getByLabel("Response count: 0")).toHaveCount(0);
  } finally {
    releaseAnalysis();
  }
  await summaryFailure;
  await expect.poll(() => summaryRequests).toBe(1);
  const fallbackError = page.getByRole("alert");
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await expectWithinViewport(page, [fallbackError, retry]);
  await expect(retry).toBeEnabled();
  await expect(page.getByLabel("Response count: 0")).toHaveCount(0);
  await page.unroute(analysisPattern);
  await page.unroute(`**/api${path}/summary`);
  await page.reload();
  const download = page.getByRole("button", { name: "Download CSV" });
  await expectWithinViewport(page, [page.getByLabel("Response count: 0"), page.getByText("No responses yet"), download]);
  await expect(page.getByText("This CSV includes respondent names and emails.")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("candidate-owner-summary-375.png"), fullPage: true });
});

test("TEST-285/286/287 owner summary CSV exposes pending and error states with keyboard recovery at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);

  const catalog = await page.request.get("/api/owner/courses");
  expect(catalog.status()).toBe(200);
  const { courses }: { courses: Array<{ id: number; code: string }> } = await catalog.json();
  const course = courses.find(item => item.code === "CPE334");
  expect(course).toBeDefined();

  const title = "Semester-end practical assessment feedback and assignment guidance across a full survey";
  const prompts = Array.from({ length: 20 }, (_, index) =>
    `Question ${String(index + 1).padStart(2, "0")} — How clearly did the detailed practical assessment guidance explain the expected result and useful feedback?`
  );
  const created = await page.request.post("/api/owner/surveys", { data: {
    courseId: course!.id,
    title,
    questions: prompts.map(prompt => ({ prompt, type: "RATING" }))
  } });
  expect(created.status()).toBe(201);
  const { survey }: { survey: { id: number } } = await created.json();
  const surveyId = survey.id;
  expect((await page.request.post(`/api/owner/surveys/${surveyId}/publish`)).status()).toBe(200);

  await page.goto(`/owner/surveys/${surveyId}/summary`);
  const heading = page.getByRole("heading", { name: "Survey summary", exact: true });
  const responseCount = page.getByLabel("Response count: 0");
  const lastPrompt = page.getByRole("heading", { name: prompts[19], exact: true });
  const downloadButton = page.getByRole("button", { name: "Download CSV", exact: true });
  await expectWithinViewport(page, [heading, responseCount, lastPrompt, downloadButton]);
  await expect(page.getByText("No responses yet", { exact: true })).toBeVisible();

  const exportPath = `**/api/owner/surveys/${surveyId}/export.csv`;
  let releaseExport = () => {};
  let signalExportStarted = () => {};
  const exportStarted = new Promise<void>(resolve => { signalExportStarted = resolve; });
  const exportGate = new Promise<void>(resolve => { releaseExport = resolve; });
  await page.route(exportPath, async route => {
    signalExportStarted();
    await exportGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "CSV service temporarily unavailable" }
    } });
  });
  const failedExport = page.waitForResponse(response => response.request().method() === "GET"
    && new URL(response.url()).pathname === `/api/owner/surveys/${surveyId}/export.csv`);
  await downloadButton.focus();
  await expect(downloadButton).toBeFocused();
  try {
    await page.keyboard.press("Enter");
    await exportStarted;
    const pending = page.getByRole("status");
    await expect(pending).toHaveText("Preparing CSV…");
    await expect(downloadButton).toBeDisabled();
    await expectWithinViewport(page, [heading, responseCount, lastPrompt, pending]);
  } finally {
    releaseExport();
  }

  expect((await failedExport).status()).toBe(503);
  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("CSV service temporarily unavailable");
  await expect(downloadButton).toBeEnabled();
  await expectWithinViewport(page, [heading, responseCount, lastPrompt, alert, downloadButton]);

  await page.unroute(exportPath);
  await page.route(exportPath, route => route.fulfill({
    status: 200,
    contentType: "text/csv; charset=utf-8",
    body: "question,answer\nSynthetic question,Synthetic answer\n"
  }));
  await downloadButton.focus();
  const downloadEvent = page.waitForEvent("download");
  await page.keyboard.press("Enter");
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe(`classpulse-survey-${surveyId}.csv`);
  await expect(alert).toHaveCount(0);
  await expect(downloadButton).toBeEnabled();
  await expectWithinViewport(page, [heading, responseCount, lastPrompt, downloadButton]);
});

test("TEST-285/286 respondent response history fits 375px during load, error and empty retry", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  let releaseHistory!: () => void;
  const heldHistory = new Promise<void>(resolve => { releaseHistory = resolve; });
  await page.route("**/api/responses/mine", async route => {
    await heldHistory;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "History temporarily unavailable" }
    } });
  });
  try {
    await page.goto("/my-responses");
    await expect(page.getByRole("status")).toContainText("Loading your responses");
    await expectWithinViewport(page, [page.getByRole("heading", { name: "My responses" }), page.getByRole("status")]);
  } finally {
    releaseHistory();
  }
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await expectWithinViewport(page, [page.getByRole("alert"), retry]);
  await page.unroute("**/api/responses/mine");
  await page.route("**/api/responses/mine", route => route.fulfill({ json: { responses: [], nextCursor: null } }));
  await retry.press("Enter");
  await expectWithinViewport(page, [page.getByText("No saved responses yet.")]);
  await page.screenshot({ path: testInfo.outputPath("candidate-respondent-history-375.png"), fullPage: true });
});

test("TEST-286 new survey form announces course loading at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  let releaseCourses = () => {};
  let signalCoursesRequest = () => {};
  const coursesRequestStarted = new Promise<void>(resolve => { signalCoursesRequest = resolve; });
  const coursesGate = new Promise<void>(resolve => { releaseCourses = resolve; });
  await page.route("**/api/owner/courses", async route => {
    signalCoursesRequest();
    await coursesGate;
    await route.continue();
  });

  try {
    await signIn(page, "ann.lee@classpulse.test", seedPassword());
    await page.getByRole("link", { name: "New survey" }).click();
    await coursesRequestStarted;
    await expect(page).toHaveURL(/\/owner\/surveys\/new$/);
    const status = page.getByRole("status");
    await expect(status).toContainText("Loading…");
    await expect(page.getByLabel("Title", { exact: true })).toHaveCount(0);
    await expectWithinViewport(page, [status]);
  } finally {
    releaseCourses();
  }

  await expect(page.getByRole("heading", { name: "New survey" })).toBeVisible();
  await expect(page.getByLabel("Course", { exact: true })).toBeVisible();
});

test("TEST-286 new survey form announces course-load failure at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/api/owner/courses", route => route.fulfill({
    status: 503,
    json: { error: { code: "SERVICE_UNAVAILABLE", message: "Course service temporarily unavailable" } }
  }));

  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await page.getByRole("link", { name: "New survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/new$/);
  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("Course service temporarily unavailable");
  await expectWithinViewport(page, [alert]);
  await expect(page.getByRole("heading", { name: "New survey" })).toHaveCount(0);
});

test("TEST-286/287 new survey form exposes pending and server validation states by keyboard at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  let releasePost = () => {};
  let signalPost = () => {};
  const postStarted = new Promise<void>(resolve => { signalPost = resolve; });
  const postGate = new Promise<void>(resolve => { releasePost = resolve; });
  await page.route("**/api/owner/surveys", async route => {
    if (route.request().method() !== "POST") return route.continue();
    signalPost();
    await postGate;
    await route.continue();
  });

  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await page.getByRole("link", { name: "New survey" }).click();
  const course = page.getByLabel("Course", { exact: true });
  const title = page.getByLabel("Title", { exact: true });
  const prompt = page.getByLabel("Question 1 text");
  await course.selectOption({ label: "CPE334 — Software Engineering" });
  await title.fill("   ");
  await prompt.fill("How clear were the assignment instructions?");
  await expectWithinViewport(page, [course, title, prompt]);

  const create = page.getByRole("button", { name: "Create survey" });
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === "POST" && new URL(response.url()).pathname === "/api/owner/surveys"
  );
  await create.focus();
  await expect(create).toBeFocused();
  try {
    await page.keyboard.press("Enter");
    await postStarted;
    const pending = page.getByRole("button", { name: "Creating…" });
    await expect(pending).toBeVisible();
    await expect(pending).toBeDisabled();
  } finally {
    releasePost();
  }

  const response = await responsePromise;
  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error.code).toBe("VALIDATION_ERROR");
  expect(body.error.details).toContainEqual({
    field: "title",
    message: "Title must be 1 to 120 characters"
  });

  await expect(page).toHaveURL(/\/owner\/surveys\/new$/);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(title).toHaveValue("   ");
  await expect(title).toHaveClass(/is-invalid/);
  await expect(title).toHaveAttribute("aria-describedby", "survey-title-error");
  const titleFeedback = page.getByText("Title must be 1 to 120 characters", { exact: true });
  await expect(titleFeedback).toBeVisible();
  await expectWithinViewport(page, [title, titleFeedback, page.getByRole("button", { name: "Create survey" })]);
});

test("TEST-285/286 edit screen exposes loading, service error and failed-save recovery at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const surveyId = await openOwnerDraft(page, "F-14 edit-state verification with a long readable title");
  const editPath = `/owner/surveys/${surveyId}/edit`;
  const surveyApi = `**/api/owner/surveys/${surveyId}`;

  let releaseLoad = () => {};
  let signalLoad = () => {};
  const loadStarted = new Promise<void>(resolve => { signalLoad = resolve; });
  const loadGate = new Promise<void>(resolve => { releaseLoad = resolve; });
  await page.route(surveyApi, async route => {
    if (route.request().method() !== "GET") return route.continue();
    signalLoad();
    await loadGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Survey temporarily unavailable" }
    } });
  });

  try {
    await page.goto(editPath);
    await loadStarted;
    const loading = page.getByRole("status");
    await expect(loading).toContainText("Loading survey…");
    await expectWithinViewport(page, [loading]);
  } finally {
    releaseLoad();
  }

  const loadAlert = page.getByRole("alert");
  const cancel = page.getByRole("link", { name: "Cancel and return" });
  await expect(loadAlert).toHaveText("Survey temporarily unavailable");
  await expectWithinViewport(page, [loadAlert, cancel]);
  await page.unroute(surveyApi);
  await page.reload();

  const prompt = page.getByLabel("Question 1 text", { exact: true });
  const save = page.getByRole("button", { name: "Save questions" });
  const originalPrompt = "How helpful were the detailed assignment instructions and practical exercises?";
  const changedPrompt = "How clearly did the long assignment instructions explain the assessment and feedback?";
  await expect(prompt).toHaveValue(originalPrompt);
  await expectWithinViewport(page, [prompt, save, page.getByRole("link", { name: "Cancel and return" })]);
  await prompt.fill(changedPrompt);

  let releaseSave = () => {};
  let signalSave = () => {};
  const saveStarted = new Promise<void>(resolve => { signalSave = resolve; });
  const saveGate = new Promise<void>(resolve => { releaseSave = resolve; });
  await page.route(`**/api/owner/surveys/${surveyId}/questions`, async route => {
    if (route.request().method() !== "PUT") return route.continue();
    signalSave();
    await saveGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Question save temporarily unavailable" }
    } });
  });

  const saveResponse = page.waitForResponse(response => response.request().method() === "PUT"
    && new URL(response.url()).pathname === `/api/owner/surveys/${surveyId}/questions`);
  await save.focus();
  await expect(save).toBeFocused();
  try {
    await page.keyboard.press("Enter");
    await saveStarted;
    const pending = page.getByRole("button", { name: "Saving…" });
    await expect(pending).toBeDisabled();
    await expectWithinViewport(page, [prompt, pending]);
  } finally {
    releaseSave();
  }

  expect((await saveResponse).status()).toBe(503);
  const saveAlert = page.getByRole("alert");
  await expect(saveAlert).toContainText("Question save temporarily unavailable");
  await expect(prompt).toHaveValue(changedPrompt);
  await expectWithinViewport(page, [prompt, saveAlert, page.getByRole("button", { name: "Save questions" })]);
});

test("TEST-285/286/287 confirmation screen handles readback states and long saved text at 375px", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  const responseId = 987654321;
  const responseApi = `**/api/responses/${responseId}`;
  const responsePath = `/responses/${responseId}`;
  let releaseRead = () => {};
  let signalRead = () => {};
  const readStarted = new Promise<void>(resolve => { signalRead = resolve; });
  const readGate = new Promise<void>(resolve => { releaseRead = resolve; });
  await page.route(responseApi, async route => {
    signalRead();
    await readGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Saved response temporarily unavailable" }
    } });
  });

  try {
    await page.goto(responsePath);
    await readStarted;
    const loading = page.getByRole("status");
    await expect(loading).toContainText("Loading your response…");
    await expectWithinViewport(page, [loading]);
  } finally {
    releaseRead();
  }

  const alert = page.getByRole("alert");
  const back = page.getByRole("link", { name: "Back to surveys" });
  await expect(alert).toHaveText("Saved response temporarily unavailable");
  await expectWithinViewport(page, [alert, back]);
  await back.focus();
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/surveys$/);

  await page.unroute(responseApi);
  const prompt = "How clearly did the detailed assignment instructions and practical feedback explain the next steps for the semester?";
  const answer = "The worked examples and written feedback made the practical assessment expectations clear and useful.";
  await page.route(responseApi, route => route.fulfill({ json: { response: {
    id: responseId,
    surveyId: 123,
    submittedAt: "2026-12-08T17:00:00.000Z",
    answers: [{ questionId: 456, prompt, type: "TEXT", textValue: answer }]
  } } }));
  await page.goto(responsePath);

  const heading = page.getByRole("heading", { name: "Response submitted" });
  const answerPrompt = page.getByText(prompt, { exact: true });
  const answerText = page.getByText(answer, { exact: true });
  const successBack = page.getByRole("link", { name: "Back to surveys" });
  await expect(heading).toBeVisible();
  await expectWithinViewport(page, [heading, answerPrompt, answerText, successBack]);
  await page.screenshot({ path: testInfo.outputPath("candidate-confirmation-375.png"), fullPage: true });
});

test("TEST-285/286/287 login preserves keyboard input through pending and service-error states at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  let releaseLogin = () => {};
  let signalLogin = () => {};
  const loginStarted = new Promise<void>(resolve => { signalLogin = resolve; });
  const loginGate = new Promise<void>(resolve => { releaseLogin = resolve; });
  await page.route("**/api/auth/login", async route => {
    if (route.request().method() !== "POST") return route.continue();
    signalLogin();
    await loginGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Sign-in service temporarily unavailable" }
    } });
  });

  await page.goto("/login");
  const email = page.getByLabel("Email");
  const password = page.getByLabel("Password");
  const signIn = page.getByRole("button", { name: "Sign in" });
  await expectWithinViewport(page, [email, password, signIn]);
  await email.fill("student1@classpulse.test");
  await password.fill("synthetic-invalid-password");
  await password.press("Tab");
  await expect(signIn).toBeFocused();

  const responsePromise = page.waitForResponse(response => response.request().method() === "POST"
    && new URL(response.url()).pathname === "/api/auth/login");
  try {
    await page.keyboard.press("Enter");
    await loginStarted;
    const pending = page.getByRole("button", { name: "Signing in…" });
    await expect(pending).toBeDisabled();
    await expectWithinViewport(page, [email, password, pending]);
  } finally {
    releaseLogin();
  }

  expect((await responsePromise).status()).toBe(503);
  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("Sign-in service temporarily unavailable");
  await expect(email).toHaveValue("student1@classpulse.test");
  await expect(password).toHaveValue("synthetic-invalid-password");
  await expectWithinViewport(page, [email, password, alert, page.getByRole("button", { name: "Sign in" })]);
});

test("TEST-285 respondent list keeps a long title, course, mode, deadline and Submitted badge keyboard-usable", async ({ page }, testInfo) => {
  const title = "RespondentSurveyTitle".repeat(6).slice(0, 120);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/api/surveys", route => route.fulfill({ json: { surveys: [{
    id: 987654322,
    title,
    courseCode: "CPE334",
    mode: "IDENTIFIED",
    status: "PUBLISHED",
    hasResponded: true,
    closesAt: "2026-12-31T23:59:00.000Z"
  }] } }));
  await page.route("**/api/surveys/987654322", route => route.fulfill({
    status: 404,
    json: { error: { code: "NOT_FOUND", message: "Survey not found" } }
  }));
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);

  const heading = page.getByRole("heading", { name: "Available surveys" });
  const survey = page.getByRole("link", { name: title, exact: true });
  const mode = page.getByText("CPE334 · Identified survey", { exact: true });
  const deadline = page.getByText(/Closes/);
  const submitted = page.getByText("Submitted", { exact: true });
  const controls = [heading, survey, mode, deadline, submitted];
  const measurements: Array<{ width: number; overflow: number; contentInsideViewport: boolean }> = [];

  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
    const boxes = [];
    for (const control of controls) {
      await expect(control).toBeVisible();
      boxes.push(await control.boundingBox());
    }
    const contentInsideViewport = boxes.every(box => box !== null && box.x >= -1 && box.x + box.width <= viewportWidth + 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    measurements.push({ width, overflow, contentInsideViewport });
    await page.screenshot({ path: testInfo.outputPath("respondent-list-" + width + ".png") });
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  let titleReachedByKeyboard = false;
  for (let tab = 0; tab < 20; tab += 1) {
    await page.keyboard.press("Tab");
    if (await survey.evaluate(element => element === document.activeElement)) {
      titleReachedByKeyboard = true;
      break;
    }
  }
  expect(titleReachedByKeyboard).toBe(true);
  const hasVisibleKeyboardFocus = await survey.evaluate(element => {
    const style = window.getComputedStyle(element);
    const outlined = style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
    return element.matches(":focus-visible") && (outlined || style.boxShadow !== "none");
  });
  expect(hasVisibleKeyboardFocus).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/surveys\/987654322$/);

  const failedWidths = measurements.filter(sample => sample.overflow > 1 || !sample.contentInsideViewport);
  expect(failedWidths, "Respondent-list measurements: " + JSON.stringify(measurements)).toEqual([]);
});

test("TEST-285/286/287 respondent answer form handles loading, error and keyboard submission states at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const title = "Course feedback for the semester-end practical assessment and supporting assignment instructions";
  const surveyId = await openOwnerDraft(page, title);
  const published = await page.request.post(`/api/owner/surveys/${surveyId}/publish`);
  expect(published.status()).toBe(200);

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);

  const surveyPath = `/surveys/${surveyId}`;
  const detailApi = `**/api/surveys/${surveyId}`;
  let releaseLoad = () => {};
  let signalLoad = () => {};
  const loadStarted = new Promise<void>(resolve => { signalLoad = resolve; });
  const loadGate = new Promise<void>(resolve => { releaseLoad = resolve; });
  await page.route(detailApi, async route => {
    if (route.request().method() !== "GET") return route.continue();
    signalLoad();
    await loadGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Survey details temporarily unavailable" }
    } });
  });

  try {
    await page.goto(surveyPath);
    await loadStarted;
    const loading = page.getByRole("status");
    await expect(loading).toContainText("Loading survey…");
    await expectWithinViewport(page, [loading]);
  } finally {
    releaseLoad();
  }

  const loadAlert = page.getByRole("alert");
  const back = page.getByRole("link", { name: "Back to surveys" });
  await expect(loadAlert).toHaveText("Survey details temporarily unavailable");
  await expectWithinViewport(page, [loadAlert, back]);
  await page.unroute(detailApi);
  await page.reload();

  const heading = page.getByRole("heading", { name: title, exact: true });
  const notice = page.getByRole("note").filter({ hasText: "Identified survey" });
  const prompt = page.getByText("How helpful were the detailed assignment instructions and practical exercises?", { exact: true });
  const rating = page.getByLabel("Rating 4 of 5");
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await expect(notice).toHaveText("Identified survey — your name is stored with your answers");
  await expectWithinViewport(page, [heading, notice, prompt, rating, submit]);
  await rating.focus();
  await page.keyboard.press("Space");
  await expect(rating).toBeChecked();
  await submit.focus();
  await expect(submit).toBeFocused();

  let releaseSubmit = () => {};
  let signalSubmit = () => {};
  const submitStarted = new Promise<void>(resolve => { signalSubmit = resolve; });
  const submitGate = new Promise<void>(resolve => { releaseSubmit = resolve; });
  const submitApi = `**/api/surveys/${surveyId}/responses`;
  await page.route(submitApi, async route => {
    if (route.request().method() !== "POST") return route.continue();
    signalSubmit();
    await submitGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Response service temporarily unavailable" }
    } });
  });
  const response = page.waitForResponse(result => result.request().method() === "POST"
    && new URL(result.url()).pathname === `/api/surveys/${surveyId}/responses`);

  try {
    await page.keyboard.press("Enter");
    await submitStarted;
    const pending = page.getByRole("button", { name: "Submitting…" });
    await expect(pending).toBeDisabled();
    await expect(rating).toBeChecked();
    await expectWithinViewport(page, [heading, notice, prompt, rating, pending]);
  } finally {
    releaseSubmit();
  }

  expect((await response).status()).toBe(503);
  const submitAlert = page.getByRole("alert");
  await expect(submitAlert).toHaveText("Response service temporarily unavailable");
  await expect(rating).toBeChecked();
  await expect(submit).toBeEnabled();
  await expectWithinViewport(page, [heading, notice, prompt, rating, submitAlert, submit]);

  await page.unroute(submitApi);
  await submit.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/responses\/\d+$/);
  await expect(page.getByText("Thanks — your response is in.", { exact: true })).toBeVisible();
});

test("TEST-285/286/287 owner lifecycle history handles loading, error and keyboard retry at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const title = "Lifecycle history for the semester-end practical assessment and assignment feedback";
  const surveyId = await openOwnerDraft(page, title);
  const surveyPath = `/owner/surveys/${surveyId}`;
  const historyApi = `**/api/owner/surveys/${surveyId}/lifecycle`;
  let releaseHistory = () => {};
  let signalHistory = () => {};
  const historyStarted = new Promise<void>(resolve => { signalHistory = resolve; });
  const historyGate = new Promise<void>(resolve => { releaseHistory = resolve; });
  await page.route(historyApi, async route => {
    if (route.request().method() !== "GET") return route.continue();
    signalHistory();
    await historyGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Lifecycle history temporarily unavailable" }
    } });
  });

  try {
    await page.goto(surveyPath);
    await historyStarted;
    const history = page.getByRole("region", { name: "Lifecycle history" });
    const loading = history.getByRole("status");
    await expect(loading).toHaveText("Loading lifecycle history…");
    await expectWithinViewport(page, [page.getByRole("heading", { name: title, exact: true }), loading]);
  } finally {
    releaseHistory();
  }

  const history = page.getByRole("region", { name: "Lifecycle history" });
  const alert = history.getByRole("alert");
  const retry = history.getByRole("button", { name: "Retry history" });
  await expect(alert).toHaveText("Could not load lifecycle history.");
  await expectWithinViewport(page, [page.getByRole("heading", { name: title, exact: true }), alert, retry]);

  await page.unroute(historyApi);
  await retry.focus();
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  const empty = history.getByText("No lifecycle events recorded for this version", { exact: true });
  await expect(empty).toBeVisible();
  await expect(retry).toHaveCount(0);
  await expectWithinViewport(page, [page.getByRole("heading", { name: title, exact: true }), empty]);
});

test("TEST-285/286/287 respondent history preserves rows through keyboard pagination error and retry at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);

  const firstTitle = "Semester-end practical assessment feedback and assignment instructions for CPE334 response history";
  const secondTitle = "A second saved response from the software engineering course";
  let cursorAttempts = 0;
  let releaseNextPage = () => {};
  let signalNextPage = () => {};
  const nextPageStarted = new Promise<void>(resolve => { signalNextPage = resolve; });
  const nextPageGate = new Promise<void>(resolve => { releaseNextPage = resolve; });
  await page.route("**/api/responses/mine*", async route => {
    const url = new URL(route.request().url());
    if (!url.searchParams.has("cursor")) {
      await route.fulfill({ json: { responses: [{
        id: 880001,
        surveyId: 880101,
        surveyTitle: firstTitle,
        surveyStatus: "CLOSED",
        courseCode: "CPE334",
        courseTitle: "Software Engineering",
        submittedAt: "2026-12-08T17:00:00.000Z"
      }], nextCursor: "fixture-page-2" } });
      return;
    }

    cursorAttempts += 1;
    if (cursorAttempts === 1) {
      signalNextPage();
      await nextPageGate;
      await route.fulfill({ status: 503, json: {
        error: { code: "SERVICE_UNAVAILABLE", message: "History page temporarily unavailable" }
      } });
      return;
    }

    await route.fulfill({ json: { responses: [{
      id: 880002,
      surveyId: 880102,
      surveyTitle: secondTitle,
      surveyStatus: "CLOSED",
      courseCode: "CPE334",
      courseTitle: "Software Engineering",
      submittedAt: "2026-12-07T17:00:00.000Z"
    }], nextCursor: null } });
  });

  await page.goto("/my-responses");
  const heading = page.getByRole("heading", { name: "My responses" });
  const first = page.getByRole("link", { name: firstTitle, exact: true });
  const loadMore = page.getByRole("button", { name: "Load more", exact: true });
  await expect(first).toBeVisible();
  await expectWithinViewport(page, [heading, first, loadMore]);
  await loadMore.focus();
  await expect(loadMore).toBeFocused();

  try {
    await page.keyboard.press("Enter");
    await nextPageStarted;
    const pending = page.getByRole("button", { name: "Loading more…" });
    await expect(pending).toBeDisabled();
    await expect(first).toBeVisible();
    await expectWithinViewport(page, [heading, first, pending]);
  } finally {
    releaseNextPage();
  }

  const alert = page.getByRole("alert");
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await expect(alert).toHaveText("History page temporarily unavailable");
  await expect(first).toBeVisible();
  await expectWithinViewport(page, [heading, first, alert, retry]);
  await retry.focus();
  await page.keyboard.press("Enter");

  const second = page.getByRole("link", { name: secondTitle, exact: true });
  await expect(second).toBeVisible();
  await expect(first).toBeVisible();
  await expect(page.getByRole("button", { name: "Load more", exact: true })).toHaveCount(0);
  await expect(alert).toHaveCount(0);
  await expectWithinViewport(page, [heading, first, second]);
});

test("FINAL-14A respondent history and saved answer wrap long unbroken content at 375px", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const measurements: Array<{ route: string; clientWidth: number; scrollWidth: number }> = [];
  const recordWidth = async (route: string) => {
    const widths = await page.evaluate(() => ({ clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    measurements.push({ route, ...widths });
    expect(widths.scrollWidth - widths.clientWidth, `${route} widths: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(1);
  };
  const title = "T".repeat(120);
  const answerText = "A".repeat(500);
  await page.route("**/api/auth/me", route => route.fulfill({ json: { user: {
    id: 880201, email: "student1@classpulse.test", fullName: "Student One", role: "RESPONDENT"
  } } }));
  await page.route("**/api/responses/mine", route => route.fulfill({ json: { responses: [{
    id: 880202, surveyId: 880203, surveyTitle: title, surveyStatus: "CLOSED",
    courseCode: "CPE334", courseTitle: "Software Engineering", submittedAt: "2026-12-11T00:00:00.000Z"
  }], nextCursor: null } }));
  await page.route("**/api/responses/880202", route => route.fulfill({ json: { response: {
    id: 880202, surveyId: 880203, submittedAt: "2026-12-11T00:00:00.000Z", answers: [{
      questionId: 880204, prompt: "Long text answer", type: "TEXT", textValue: answerText
    }]
  } } }));

  await page.goto("/my-responses");
  const titleLink = page.getByRole("link", { name: title, exact: true });
  await expect(titleLink).toBeVisible();
  await expect(page.getByText("CPE334 · Software Engineering · CLOSED · Identified survey", { exact: true })).toBeVisible();
  await expect(page.getByText(/2026/)).toBeVisible();
  await recordWidth("/my-responses");
  await expectWithinViewport(page, [page.getByRole("heading", { name: "My responses" }), titleLink]);
  await titleLink.focus();
  await expect(titleLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/my-responses\/880202$/);
  const answer = page.getByText(answerText, { exact: true });
  await expect(answer).toBeVisible();
  await recordWidth("/my-responses/880202");
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Saved response" }), answer]);
  await page.reload();
  await expect(page.getByText(answerText, { exact: true })).toBeVisible();
  await recordWidth("/my-responses/880202 after reload");
  const back = page.getByRole("link", { name: "Back to my responses", exact: true });
  await expectWithinViewport(page, [back]);
  await back.focus();
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/my-responses$/);
  await expect(page.getByRole("link", { name: title, exact: true })).toBeVisible();
  await writeFile(resolve(process.cwd(), "evidence/sprint-3/FINAL-14A-respondent-history/green-widths.json"), JSON.stringify(measurements, null, 2) + "\n");
  await testInfo.attach("FINAL-14A-widths.json", { body: JSON.stringify(measurements, null, 2), contentType: "application/json" });
});

test("TEST-285/286 owner survey detail handles loading, service error and keyboard recovery at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const title = "Owner survey detail for the semester-end practical assessment and assignment feedback";
  const surveyId = await openOwnerDraft(page, title);
  const surveyPath = `/owner/surveys/${surveyId}`;
  const detailApi = `**/api/owner/surveys/${surveyId}`;
  let releaseDetail = () => {};
  let signalDetail = () => {};
  const detailStarted = new Promise<void>(resolve => { signalDetail = resolve; });
  const detailGate = new Promise<void>(resolve => { releaseDetail = resolve; });
  await page.route(detailApi, async route => {
    if (route.request().method() !== "GET") return route.continue();
    signalDetail();
    await detailGate;
    await route.fulfill({ status: 503, json: {
      error: { code: "SERVICE_UNAVAILABLE", message: "Survey detail temporarily unavailable" }
    } });
  });

  try {
    await page.goto(surveyPath);
    await detailStarted;
    const loading = page.getByRole("status");
    await expect(loading).toContainText("Loading survey…");
    await expectWithinViewport(page, [loading]);
  } finally {
    releaseDetail();
  }

  const alert = page.getByRole("alert");
  const back = page.getByRole("link", { name: "Back to your surveys", exact: true });
  await expect(alert).toHaveText("Survey detail temporarily unavailable");
  await expectWithinViewport(page, [alert, back]);
  await page.unroute(detailApi);
  await back.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/owner$/);
  await page.goto(surveyPath);
  await expectWithinViewport(page, [page.getByRole("heading", { name: title, exact: true })]);
});

test("TEST-285/286 root redirect and unknown route remain readable at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expectWithinViewport(page, [
    page.getByRole("heading", { name: "Sign in" }),
    page.getByLabel("Email"),
    page.getByLabel("Password"),
    page.getByRole("button", { name: "Sign in" })
  ]);

  await page.goto("/unknown-final-delivery-route");
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Page not found", exact: true })]);
});

test("TEST-285 signed-out and wrong-role routes return to an allowed page at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/owner/surveys/new");
  await expect(page).toHaveURL(/\/login$/);
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Sign in" })]);

  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  await page.goto("/owner");
  await expect(page).toHaveURL(/\/surveys$/);
  await expectWithinViewport(page, [page.getByRole("heading", { name: "Available surveys", exact: true })]);
});

test("TEST-285 stale session cookie returns to a keyboard-usable login page at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login");
  await page.context().addCookies([{
    name: "cp_session",
    value: "revoked-test-session-token",
    url: new URL(page.url()).origin,
    httpOnly: true,
    sameSite: "Lax"
  }]);

  const sessionCheck = page.waitForResponse(response => response.request().method() === "GET"
    && new URL(response.url()).pathname === "/api/auth/me");
  await page.goto("/owner/surveys/new");
  expect((await sessionCheck).status()).toBe(401);
  await expect(page).toHaveURL(/\/login$/);

  const heading = page.getByRole("heading", { name: "Sign in", exact: true });
  const email = page.getByLabel("Email", { exact: true });
  const password = page.getByLabel("Password", { exact: true });
  const submit = page.getByRole("button", { name: "Sign in", exact: true });
  await email.focus();
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
  await expectWithinViewport(page, [heading, email, password, submit]);
});

test("TEST-285/287 anonymous answer mode and confirmation stay readable at 375px", async ({ browser, page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const title = "Anonymous feedback on assignment guidance, project supervision and weekly practical exercises in CPE334";
  const prompt = "How clear were the weekly practical instructions?";
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  await page.getByRole("link", { name: "New survey" }).click();
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Question 1 text").fill(prompt);
  await page.getByRole("radio", { name: /^Anonymous/ }).check();
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  const surveyPath = new URL(page.url()).pathname.replace(/^\/owner/, "");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published", { exact: true })).toBeVisible();

  const studentContext = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const student = await studentContext.newPage();
    await student.setViewportSize({ width: 375, height: 812 });
    await signIn(student, "student1@classpulse.test", seedPassword());
    await expect(student).toHaveURL(new RegExp("/surveys$"));
    const surveyLink = student.getByRole("link", { name: title, exact: true });
    await expect(surveyLink).toBeVisible();
    await expect(surveyLink).toHaveAttribute("href", surveyPath);
    await surveyLink.click();
    await expect(student).toHaveURL(new RegExp("/surveys/[0-9]+$"));
    const notice = student.getByText("Anonymous survey — your participation is recorded separately from your answers.", { exact: true });
    const heading = student.getByRole("heading", { name: title, exact: true });
    await expect(heading).toBeVisible();
    const rating = student.getByLabel("Rating 4 of 5");
    const submit = student.getByRole("button", { name: "Submit", exact: true });
    await expectWithinViewport(student, [notice, heading, student.getByText(prompt, { exact: true }), rating, submit]);
    await rating.focus();
    await student.keyboard.press("Space");
    await expect(rating).toBeChecked();
    await submit.focus();
    await submit.press("Enter");

    const saved = student.getByText(/anonymous submission was saved/i);
    const back = student.getByRole("link", { name: "Back to surveys" });
    await expect(saved).toBeVisible();
    await expect(student).not.toHaveURL(/\/responses\/\d+$/);
    await expect(student.locator("time")).toHaveCount(0);
    await expectWithinViewport(student, [saved, back]);
  } finally {
    await studentContext.close();
  }
});

test("TEST-285/286 edit screen preserves unsaved questions after a stale conflict at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const title = "F-14 stale edit fallback remains readable for a long survey title";
  const surveyId = await openOwnerDraft(page, title);
  const editPath = `/owner/surveys/${surveyId}/edit`;
  await page.goto(editPath);

  const heading = page.getByRole("heading", { name: "Edit questions" });
  const titleLine = page.getByText(`Editing ${title}`, { exact: true });
  const prompt = page.getByLabel("Question 1 text", { exact: true });
  const save = page.getByRole("button", { name: "Save questions" });
  const cancel = page.getByRole("link", { name: "Cancel and return" });
  const unsaved = "How clearly did the detailed practical assessment instructions explain the required steps and feedback?";
  await expect(prompt).toHaveValue("How helpful were the detailed assignment instructions and practical exercises?");
  await prompt.fill(unsaved);
  await expectWithinViewport(page, [heading, titleLine, prompt, save, cancel]);

  await page.route(`**/api/owner/surveys/${surveyId}/questions`, async route => {
    if (route.request().method() !== "PUT") return route.continue();
    await route.fulfill({ status: 409, json: {
      error: { code: "STALE_SURVEY", message: "The survey changed; reload and try again" }
    } });
  });
  const saved = page.waitForResponse(response => response.request().method() === "PUT"
    && new URL(response.url()).pathname === `/api/owner/surveys/${surveyId}/questions`);
  await save.focus();
  await expect(save).toBeFocused();
  await page.keyboard.press("Enter");

  expect((await saved).status()).toBe(409);
  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("The survey changed; reload and try again Reload the survey before trying again; your unsaved edits are still shown.");
  await expect(page).toHaveURL(editPath);
  await expect(prompt).toHaveValue(unsaved);
  await expect(save).toBeEnabled();
  await expectWithinViewport(page, [heading, titleLine, alert, prompt, save, cancel]);
});


test("TEST-285 edit screen keeps a maximum-density draft usable at 375px and 1280px", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);

  const catalog = await page.request.get("/api/owner/courses");
  expect(catalog.status()).toBe(200);
  const { courses }: { courses: Array<{ id: number; code: string }> } = await catalog.json();
  const course = courses.find(item => item.code === "CPE334");
  expect(course).toBeDefined();

  const title = "Practical assessment guidance and feedback across a full 20-question survey";
  const prompts = Array.from({ length: 20 }, (_, index) =>
    `Question ${String(index + 1).padStart(2, "0")} — How clearly did the practical assessment guidance explain the expected result and useful feedback?`
  );
  const created = await page.request.post("/api/owner/surveys", { data: {
    courseId: course!.id,
    title,
    questions: prompts.map(prompt => ({ prompt, type: "RATING" }))
  } });
  expect(created.status()).toBe(201);
  const { survey }: { survey: { id: number } } = await created.json();

  await page.goto(`/owner/surveys/${survey.id}/edit`);
  const heading = page.getByRole("heading", { name: "Edit questions" });
  const titleLine = page.getByText(`Editing ${title}`, { exact: true });
  const first = page.getByLabel("Question 1 text", { exact: true });
  const last = page.getByLabel("Question 20 text", { exact: true });
  const save = page.getByRole("button", { name: "Save questions" });
  const cancel = page.getByRole("link", { name: "Cancel and return" });

  await expect(page.getByLabel(/Question \d+ text/)).toHaveCount(20);
  await expect(first).toHaveValue(prompts[0]);
  await expect(last).toHaveValue(prompts[19]);
  await expectWithinViewport(page, [heading, titleLine, first, last, save, cancel]);
  await page.screenshot({ path: testInfo.outputPath("20-question-edit-mobile.png"), fullPage: true });

  await page.setViewportSize({ width: 1280, height: 812 });
  await expectWithinViewport(page, [heading, titleLine, first, last, save, cancel]);
  await page.screenshot({ path: testInfo.outputPath("20-question-edit-desktop.png"), fullPage: true });
});
