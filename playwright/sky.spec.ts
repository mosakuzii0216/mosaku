import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 本文の左と右に、星がいくつあるか。本文に重なった星は、どちらにも数えない
const countSides = (page: Page) =>
  page.evaluate(() => {
    const text = document.querySelector(".editor")!.getBoundingClientRect();
    const stars = [...document.querySelectorAll(".star")].map((el) =>
      el.getBoundingClientRect(),
    );
    return {
      left: stars.filter((star) => star.right <= text.left).length,
      right: stars.filter((star) => star.left >= text.right).length,
    };
  });

test("夜の書斎では、星が40個、上から下まで散らばる", async ({ page }) => {
  await openWithTheme(page, "yoru");
  const stars = page.locator(".star");

  await expect(stars).toHaveCount(40);
  const tops = await stars.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().top),
  );
  expect(Math.min(...tops)).toBeLessThan(180);
  expect(Math.max(...tops)).toBeGreaterThan(540);
  // 飾りなので、読み上げには出さない
  await expect(page.locator(".sky")).toHaveAttribute("aria-hidden", "true");
});

test("ほかのテーマでは、星を出さない", async ({ page }) => {
  await openWithTheme(page, "mori");

  await expect(page.locator(".star")).toHaveCount(0);
});

test("星は本文に重ならず、左右の余白に20個ずつある", async ({ page }) => {
  await openWithTheme(page, "yoru");

  expect(await countSides(page)).toEqual({ left: 20, right: 20 });
});

test("AIの席を開いて本文が左に寄っても、星は重ならない", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await page.getByRole("button", { name: "AI", exact: true }).click();
  await expect(page.locator(".ai-pane")).toBeVisible();

  expect(await countSides(page)).toEqual({ left: 20, right: 20 });
});

test("動きを減らす設定では、またたかない", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await expect(page.locator(".star").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("星がまたたく。始まりもそろわない", async ({ page }) => {
    await openWithTheme(page, "yoru");
    const star = page.locator(".star").first();
    await expect(star).toBeVisible();
    const brightness = () =>
      star.evaluate((el) => getComputedStyle(el).opacity);

    const before = await brightness();
    await expect.poll(brightness).not.toBe(before);
    await expect(star).not.toHaveCSS("animation-delay", "0s");
  });
});
