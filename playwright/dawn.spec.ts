import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 本文の左と右に、星がいくつあるか。本文に重なった星は、どちらにも数えない
const countSides = (page: Page) =>
  page.evaluate(() => {
    const text = document.querySelector(".editor")!.getBoundingClientRect();
    const stars = [...document.querySelectorAll(".dawn-star")].map((el) =>
      el.getBoundingClientRect(),
    );
    return {
      left: stars.filter((star) => star.right <= text.left).length,
      right: stars.filter((star) => star.left >= text.right).length,
    };
  });

test("暁の丘では、空の上の方に、星が16個残っている", async ({ page }) => {
  await openWithTheme(page, "asa");
  const stars = page.locator(".dawn-star");

  await expect(stars).toHaveCount(16);
  // 下の方は紅が差していて、星が見えない。星は画面の上から半分にだけある
  const bottoms = await stars.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().bottom),
  );
  expect(Math.max(...bottoms)).toBeLessThan(page.viewportSize()!.height / 2);
  // 飾りなので、読み上げには出さない
  await expect(page.locator(".sky")).toHaveAttribute("aria-hidden", "true");
});

test("星は本文に重ならず、左右の余白に8個ずつある", async ({ page }) => {
  await openWithTheme(page, "asa");

  expect(await countSides(page)).toEqual({ left: 8, right: 8 });
});

test("ほかのテーマでは、明けがたの星を出さない", async ({ page }) => {
  await openWithTheme(page, "mori");

  await expect(page.locator(".dawn-star")).toHaveCount(0);
});

test("動きを減らす設定では、星はまたたかない", async ({ page }) => {
  await openWithTheme(page, "asa");

  await expect(page.locator(".dawn-star").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("星がまたたく", async ({ page }) => {
    await openWithTheme(page, "asa");
    const star = page.locator(".dawn-star").first();
    await expect(star).toHaveCSS("animation-name", "asa-twinkle");
    const brightness = () =>
      star.evaluate((el) => getComputedStyle(el).opacity);

    const before = await brightness();
    await expect.poll(brightness).not.toBe(before);
  });
});

test.describe("スマホ", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("星は、文章の下の空にある", async ({ page }) => {
    await openWithTheme(page, "asa");
    const text = (await page.locator(".editor").boundingBox())!;

    const tops = await page
      .locator(".dawn-star")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    // 空の外(上)にはみ出した星は、隠れている
    const sky = (await page.locator(".sky").boundingBox())!;
    const shown = tops.filter((top) => top >= sky.y);
    expect(shown.length).toBeGreaterThan(0);
    expect(Math.min(...shown)).toBeGreaterThanOrEqual(text.y + text.height);
  });
});
