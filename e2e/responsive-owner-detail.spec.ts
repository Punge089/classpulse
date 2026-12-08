import { expect, test, type Locator, type Page } from "@playwright/test";
import { seedPassword, signIn } from "./helpers";

async function expectWithinViewport(page: Page, controls: Locator[]): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    { message: "document horizontal overflow in CSS pixels" }).toBeLessThanOrEqual(1);
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  for (const control of controls) {
    await expect(control).toBeVisible();
    const box = await control.boundingBox();
    if (!box) throw new Error("Expected a visible control to have a bounding box");
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
  }
}

async function focusByKeyboard(page: Page, target: Locator): Promise<void> {
  for (let step = 0; step < 30; step += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate(element => element === document.activeElement)) {
      await expect(target).toBeFocused();
      const hasVisibleFocus = await target.evaluate(element => {
        if (!element.matches(":focus-visible")) return false;
        const style = getComputedStyle(element);
        return style.outlineStyle !== "none" || style.boxShadow !== "none";
      });
      expect(hasVisibleFocus).toBe(true);
      return;
    }
  }
  throw new Error("Keyboard Tab did not reach the expected owner detail action");
}

for (const width of [375, 768, 1280]) {
  test(`F-14 owner detail keeps a persisted unbroken title and draft actions in ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await signIn(page, "ann.lee@classpulse.test", seedPassword());
    await expect(page).toHaveURL(/\/owner$/);

    const catalog = await page.request.get("/api/owner/courses");
    expect(catalog.ok()).toBeTruthy();
    const { courses }: { courses: Array<{ id: number; code: string }> } = await catalog.json();
    const course = courses.find(item => item.code === "CPE334");
    expect(course).toBeDefined();

    const prefix = String(width);
    const title = `${prefix}${"S".repeat(120 - prefix.length)}`;
    expect(title).toHaveLength(120);
    const created = await page.request.post("/api/owner/surveys", { data: {
      courseId: course!.id,
      title,
      questions: [{ prompt: "How clearly did the assessment instructions explain the next steps?", type: "RATING" }]
    } });
    expect(created.status()).toBe(201);
    const { survey }: { survey: { id: number } } = await created.json();
    const detailPath = `/owner/surveys/${survey.id}`;
    await page.goto(detailPath);

    const heading = page.getByRole("heading", { level: 1, name: title, exact: true });
    const mode = page.getByText("Identified survey", { exact: true });
    const status = page.getByText("Draft", { exact: true });
    const edit = page.getByRole("link", { name: "Edit questions" });
    const publish = page.getByRole("button", { name: "Publish" });
    await expect(heading).toBeVisible();
    await expectWithinViewport(page, [heading, mode, status, edit, publish]);

    await focusByKeyboard(page, edit);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/owner/surveys/${survey.id}/edit$`));
    await expect(page.getByRole("heading", { name: "Edit questions" })).toBeVisible();
    await expect(page.getByLabel("Question 1 text")).toHaveValue("How clearly did the assessment instructions explain the next steps?");

    await page.goto(detailPath);
    const publishAgain = page.getByRole("button", { name: "Publish" });
    await focusByKeyboard(page, publishAgain);
    await page.keyboard.press("Enter");
    await expect(page.getByText("Published", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "View summary" })).toBeVisible();
  });
}
