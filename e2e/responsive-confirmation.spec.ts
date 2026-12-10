import { expect, test } from "@playwright/test";
import { seedPassword, signIn } from "./helpers";

test.use({ actionTimeout: 5_000 });
test.describe.configure({ timeout: 45_000 });

test("F-14 #170 keeps a persisted long saved answer inside responsive confirmation bounds", async ({ page, baseURL }, testInfo) => {
  const title = "F-14 confirmation wrap " + Date.now();
  const prompt = "What would you like the instructor to know?";
  const longAnswer = "x".repeat(500);

  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page, "ann.lee@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/owner$/);
  await page.getByRole("link", { name: "New survey" }).click();
  await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Question 1 text").fill(prompt);
  await page.getByLabel("Question 1 type").selectOption("TEXT");
  await page.getByRole("button", { name: "Create survey" }).click();
  await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
  const surveyId = Number(page.url().match(/\/owner\/surveys\/(\d+)$/)?.[1]);
  expect(Number.isInteger(surveyId)).toBe(true);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, "student1@classpulse.test", seedPassword());
  await expect(page).toHaveURL(/\/surveys$/);
  await page.getByRole("link", { name: title }).click();
  await page.getByLabel(prompt).fill(longAnswer);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page).toHaveURL(/\/responses\/\d+$/);
  const responseId = Number(page.url().match(/\/responses\/(\d+)$/)?.[1]);
  expect(Number.isInteger(responseId)).toBe(true);

  const persisted = await page.request.get(new URL("/api/responses/" + responseId, baseURL!).toString());
  expect(persisted.status()).toBe(200);
  const saved = await persisted.json();
  expect(saved.response.answers).toHaveLength(1);
  expect(saved.response.answers[0].textValue).toBe(longAnswer);

  const heading = page.getByRole("heading", { name: "Response submitted", exact: true });
  const savedPrompt = page.getByText(prompt, { exact: true });
  const savedText = page.getByText(longAnswer, { exact: true });
  const backLink = page.getByRole("link", { name: "Back to surveys", exact: true });
  await expect(heading).toBeVisible();
  await expect(savedPrompt).toBeVisible();
  await expect(savedText).toBeVisible();
  await expect(backLink).toBeVisible();

  const samples: Array<{ width: number; overflow: number; contentInsideViewport: boolean }> = [];
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await expect(heading).toBeVisible();
    await expect(savedPrompt).toBeVisible();
    await expect(savedText).toHaveText(longAnswer);
    await expect(backLink).toBeVisible();
    const boxes = await Promise.all([heading, savedPrompt, savedText, backLink].map(locator => locator.boundingBox()));
    const contentInsideViewport = boxes.every(box => box !== null && box.x >= 0 && box.x + box.width <= width + 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    samples.push({ width, overflow, contentInsideViewport });
    await page.screenshot({ path: testInfo.outputPath("confirmation-" + width + ".png") });
  }

  const failedWidths = samples.filter(sample => sample.overflow > 1 || !sample.contentInsideViewport);
  expect(failedWidths, "Responsive measurements: " + JSON.stringify(samples)).toEqual([]);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("body").click({ position: { x: 2, y: 2 }, force: true });
  let backLinkReachedByKeyboard = false;
  for (let tab = 0; tab < 20; tab += 1) {
    await page.keyboard.press("Tab");
    if (await backLink.evaluate(element => element === document.activeElement)) {
      backLinkReachedByKeyboard = true;
      break;
    }
  }
  expect(backLinkReachedByKeyboard).toBe(true);
  const hasVisibleKeyboardFocus = await backLink.evaluate(element => {
    const style = window.getComputedStyle(element);
    const outlined = style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
    return element.matches(":focus-visible") && (outlined || style.boxShadow !== "none");
  });
  expect(hasVisibleKeyboardFocus).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/surveys$/);
});
