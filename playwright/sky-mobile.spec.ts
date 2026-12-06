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
  // 夜空は、画面の下の端の近く(下の余白48pxのところ)まで届く。星の無い帯を作らない
  expect(sky.y + sky.height).toBeGreaterThanOrEqual(844 - 48);
});

test("文章が画面からあふれるほど長くても、文章の下に、画面の3分の1の夜空を残す", async ({
  page,
}) => {
  await openWithTheme(page, "yoru");

  await page.locator(".ProseMirror").click();
  await page.keyboard.insertText("長い夜の話。".repeat(150));

  // 最後の行を目の高さまで上げて書くための、余白にもなる
  await expect
    .poll(async () => Math.round((await box(page, ".sky")).height))
    .toBe(Math.round(844 / 3));
  const text = await box(page, ".editor");
  const sky = await box(page, ".sky");
  expect(sky.y).toBeGreaterThanOrEqual(text.y + text.height);
  // 空の外へ、星がはみ出さない
  await expect(page.locator(".sky")).toHaveCSS("overflow", "hidden");
});
