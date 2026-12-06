import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

const LINE = "今日のことを、少しずつ書いていく。";

// 本文の最後に、改行しながら行を書き足していく
const writeLines = async (page: Page, count: number) => {
  for (let i = 0; i < count; i++) {
    await page.keyboard.press("Enter");
    await page.keyboard.type(LINE);
  }
};

// いま書いている行(最後の段落)の、画面の上からの位置
const lastLine = (page: Page) =>
  page
    .locator(".ProseMirror p")
    .last()
    .evaluate((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return { top, bottom };
    });

// 目の高さ。画面の上から3分の2のところ
const eyeOf = (page: Page) => (page.viewportSize()!.height * 2) / 3;

const scrollYOf = (page: Page) => page.evaluate(() => window.scrollY);

test("長く書いても、書いている行は目の高さに留まって、画面の下へ沈まない", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  await page.locator(".ProseMirror").click();
  await writeLines(page, 25);

  // 画面は送られている
  expect(await scrollYOf(page)).toBeGreaterThan(0);
  // 目の高さの線が、書いている行にかかっている
  const line = await lastLine(page);
  expect(line.top).toBeLessThanOrEqual(eyeOf(page));
  expect(line.bottom).toBeGreaterThanOrEqual(eyeOf(page));
});

test("目の高さより上の行を直すときは、画面を動かさない", async ({ page }) => {
  await openWithTheme(page, "mori");
  await page.locator(".ProseMirror").click();
  await writeLines(page, 25);
  const before = await scrollYOf(page);

  // 画面の上のほうに見えている行を押して、書き足す
  const lines = page.locator(".ProseMirror p");
  const upper = await lines.evaluateAll((ps) =>
    ps.findIndex((p) => p.getBoundingClientRect().top > 200),
  );
  await lines.nth(upper).click();
  await page.keyboard.type("。");

  expect(await scrollYOf(page)).toBe(before);
});

test.describe("スマホ", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("長く書いても、書いている行が保存の知らせに重ならない", async ({
    page,
  }) => {
    await openWithTheme(page, "hiru");
    await page.locator(".ProseMirror").tap();
    await writeLines(page, 25);
    await expect(page.locator(".memo-status")).toHaveText(/しました/);

    const line = await lastLine(page);
    const status = (await page.locator(".memo-status").boundingBox())!;
    expect(line.bottom).toBeLessThan(status.y);
    // スマホでも、目の高さに留まっている
    expect(line.top).toBeLessThanOrEqual(eyeOf(page));
    expect(line.bottom).toBeGreaterThanOrEqual(eyeOf(page));
  });
});
