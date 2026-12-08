import { expect, test } from "@playwright/test";
import { seedPassword, signIn } from "./helpers";

test("TEST-285/286/287 persisted owner-list titles wrap without overflow and stay keyboard reachable", async ({ page }) => {
  const longTitle = "U".repeat(120);
  const thaiTitle = "ประสบการณ์การเรียนรู้และการสอนในรายวิชาวิศวกรรมซอฟต์แวร์";
  const normalTitle = "Responsive owner list regression survey";
  const titles = [
    { title: longTitle, mode: "IDENTIFIED" as const },
    { title: thaiTitle, mode: "ANONYMOUS" as const },
    { title: normalTitle, mode: "IDENTIFIED" as const }
  ];

  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  const catalog = await page.request.get("/api/owner/courses");
  expect(catalog.status()).toBe(200);
  const { courses }: { courses: Array<{ id: number; code: string }> } = await catalog.json();
  const course = courses.find(item => item.code === "CPE334");
  expect(course).toBeDefined();

  const surveyIds: number[] = [];
  for (const item of titles) {
    const response = await page.request.post("/api/owner/surveys", { data: {
      courseId: course!.id,
      title: item.title,
      mode: item.mode,
      questions: [{ prompt: "How helpful was this course?", type: "RATING" }]
    } });
    expect(response.status(), "create " + item.mode + " survey " + item.title.slice(0, 20)).toBe(201);
    const { survey }: { survey: { id: number; title: string; mode: string } } = await response.json();
    expect(survey.title).toBe(item.title);
    expect(survey.mode).toBe(item.mode);
    surveyIds.push(survey.id);
  }

  await page.goto("/owner");
  await expect(page.getByRole("heading", { name: "Your surveys" })).toBeVisible();
  const violations: string[] = [];
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(page.getByRole("link", { name: "New survey", exact: true })).toBeVisible();

    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    if (overflow > 1) violations.push(width + "px document overflow=" + overflow + "px");

    for (let index = 0; index < titles.length; index += 1) {
      const item = titles[index];
      const link = page.getByRole("link", { name: item.title, exact: true });
      await expect(link, "full title link at " + width + "px").toBeVisible();
      await expect(link).toHaveText(item.title);
      const row = link.locator("xpath=ancestor::li[1]");
      await expect(row.getByText("Draft", { exact: true })).toBeVisible();
      await expect(row).toContainText("CPE334");

      const text = await link.evaluate(element => ({
        value: element.textContent,
        rects: Array.from(element.getClientRects()).map(rect => ({ left: rect.left, right: rect.right })),
        viewport: document.documentElement.clientWidth
      }));
      if (text.value !== item.title) violations.push(width + "px title " + (index + 1) + " lost text");
      if (text.rects.length === 0 || text.rects.some(rect => rect.left < -1 || rect.right > text.viewport + 1)) {
        violations.push(width + "px title " + (index + 1) + " has clipped or out-of-viewport text");
      }

      const status = row.getByText("Draft", { exact: true });
      const statusBox = await status.boundingBox();
      if (!statusBox || statusBox.x < -1 || statusBox.x + statusBox.width > width + 1) {
        violations.push(width + "px status escaped survey " + surveyIds[index]);
      }
      const rowText = await row.textContent() ?? "";
      if (item.mode === "ANONYMOUS") {
        if (!rowText.includes("Anonymous survey") || /\d+\s+responses?/i.test(rowText)) {
          violations.push(width + "px anonymous row lost its mode notice or exposed a count");
        }
      }
    }

    const newSurvey = await page.getByRole("link", { name: "New survey", exact: true }).boundingBox();
    if (!newSurvey || newSurvey.x < -1 || newSurvey.x + newSurvey.width > width + 1) {
      violations.push(width + "px New survey control escaped the viewport");
    }
  }
  expect(violations, "owner list must preserve all three persisted rows without clipping or horizontal overflow").toEqual([]);

  await page.setViewportSize({ width: 375, height: 900 });
  const longLink = page.getByRole("link", { name: longTitle, exact: true });
  await longLink.focus();
  await expect(longLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp("/owner/surveys/" + surveyIds[0] + "$"));
  await expect(page.getByRole("heading", { name: longTitle, exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/owner$/);
  await expect(page.getByRole("link", { name: longTitle, exact: true })).toBeVisible();
});
