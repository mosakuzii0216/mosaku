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

// 流れ星を1つ流して、流れ始めと流れ終わりの位置を測る。
// くじ(Math.random)の目を決めて、流れる所を決める
async function shoot(page: Page, lottery: number) {
  await page.evaluate((value) => {
    Math.random = () => value;
  }, lottery);
  await page.clock.fastForward("03:00");
  const shooting = page.locator(".shooting-star");
  await expect(shooting).toHaveCount(1);

  const path = await shooting.evaluate((el) => {
    // 流れる動きを止めて、流れ始め(0秒)と流れ終わり(1秒)に合わせて測る
    const [flow] = el.getAnimations();
    if (!flow) return null;
    flow.pause();
    flow.currentTime = 0;
    const start = el.getBoundingClientRect().toJSON();
    flow.currentTime = 1000;
    const end = el.getBoundingClientRect().toJSON();
    return { start, end };
  });
  // 動きが無い(CSSが無い)ときはnull
  expect(path).not.toBeNull();
  return path!;
}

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

  test("流れ星は、右の余白では本文から離れて右下へ流れる", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "yoru");
    const text = (await page.locator(".editor").boundingBox())!;

    // くじの目が大きいと、右の余白の、本文にいちばん近い所から流れる
    const { start, end } = await shoot(page, 0.99);

    expect(start.left).toBeGreaterThanOrEqual(text.x + text.width);
    expect(end.left).toBeGreaterThan(start.left);
    expect(end.top).toBeGreaterThan(start.top);
  });

  test("左の余白では、本文から離れて左下へ流れる", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "yoru");
    const text = (await page.locator(".editor").boundingBox())!;

    const { start, end } = await shoot(page, 0.4);

    expect(start.right).toBeLessThanOrEqual(text.x);
    expect(end.right).toBeLessThan(start.right);
    expect(end.top).toBeGreaterThan(start.top);
  });

  test("流れ星は、流れ終わると消える", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "yoru");

    await page.clock.fastForward("03:00");
    const shooting = page.locator(".shooting-star");
    await expect(shooting).toHaveCount(1);
    await expect(shooting).toHaveCount(0);
  });
});
