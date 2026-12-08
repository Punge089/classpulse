import { expect, test } from "@playwright/test";
import { seedPassword, signIn } from "./helpers";

test("TEST-221 identified and anonymous surveys disclose mode and show the correct confirmation", async ({ browser, page }) => {
  const password = seedPassword();
  const identifier = Date.now();
  await signIn(page, "ann.lee@classpulse.test", password);
  await expect(page).toHaveURL(/\/owner$/);
  const modes = [
    { label: "Identified", notice: "Identified survey — your name is stored with your answers" },
    { label: "Anonymous", notice: "Anonymous survey — your participation is recorded separately from your answers." }
  ] as const;
  const links: string[] = [];
  for (const mode of modes) {
    await page.goto("/owner");
    await page.getByRole("link", { name: "New survey" }).click();
    await page.getByLabel("Course", { exact: true }).selectOption({ label: "CPE334 — Software Engineering" });
    await page.getByLabel("Title", { exact: true }).fill(`F11 ${mode.label} ${identifier}`);
    await page.getByLabel("Question 1 text").fill("Rate this class");
    await page.getByRole("radio", { name: new RegExp(`^${mode.label}`) }).check();
    await page.getByRole("button", { name: "Create survey" }).click();
    await expect(page).toHaveURL(/\/owner\/surveys\/\d+$/);
    links.push(new URL(page.url()).pathname.replace(/^\/owner/, ""));
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByText("Published", { exact: true })).toBeVisible();
  }

  const respondent = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const student = await respondent.newPage();
    await signIn(student, "student1@classpulse.test", password);
    await expect(student).toHaveURL(/\/surveys$/);
    for (const [index, mode] of modes.entries()) {
      await student.goto(links[index]);
      await expect(student.getByText(mode.notice, { exact: true })).toBeVisible();
      const choice = student.getByLabel("Rating 4 of 5");
      await choice.locator("xpath=..").click();
      await expect(choice).toBeChecked();
      await student.getByRole("button", { name: "Submit", exact: true }).click();
      await expect(student.getByRole("link", { name: "Back to surveys" })).toBeVisible();
      if (mode.label === "Anonymous") {
        await expect(student.getByText(/anonymous submission was saved/i)).toBeVisible();
        await expect(student).not.toHaveURL(/\/responses\/\d+$/);
        await expect(student.locator("time")).toHaveCount(0);
      } else {
        await expect(student).toHaveURL(/\/responses\/\d+$/);
        await expect(student.locator("time")).toBeVisible();
      }
    }
  } finally {
    await respondent.close();
  }
});
