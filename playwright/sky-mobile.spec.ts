import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 余白のない、スマホの画面
test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

const box = async (page: Page, selector: string) =>
  (await page.locator(selector).boundingBox())!;

test("スマホでは、文章の下に、画面の幅いっぱいの夜空が広がる", async ({
  page,
}) => {
  await openWithTheme(page, "yoru");

  const text = await box(page, ".editor");
  const sky = await box(page, ".sky");
  expect(sky.y).toBeGreaterThanOrEqual(text.y + text.height);
  expect(sky.height).toBeGreaterThan(200);
  expect([sky.x, sky.width]).toEqual([0, 390]);
});

test("文章が画面からあふれるほど長いと、夜空は閉じる", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await page.locator(".ProseMirror").click();
  await page.keyboard.insertText("長い夜の話。".repeat(150));

  await expect.poll(async () => (await box(page, ".sky")).height).toBe(0);
  // 閉じた空から、星がはみ出さない
  await expect(page.locator(".sky")).toHaveCSS("overflow", "hidden");
});
