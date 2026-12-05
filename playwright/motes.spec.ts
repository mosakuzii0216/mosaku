import { test, expect } from "@playwright/test";
import { openWithTheme } from "./helpers";

test("霧の森では、光の粒が40個、本文に重ならずに左右の余白に20個ずつある", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  await expect(page.locator(".mote")).toHaveCount(40);

  // 本文の左と右に、粒がいくつあるか。本文に重なった粒は、どちらにも数えない
  const sides = await page.evaluate(() => {
    const text = document.querySelector(".editor")!.getBoundingClientRect();
    const motes = [...document.querySelectorAll(".mote")].map((el) =>
      el.getBoundingClientRect(),
    );
    return {
      left: motes.filter((mote) => mote.right <= text.left).length,
      right: motes.filter((mote) => mote.left >= text.right).length,
    };
  });
  expect(sides).toEqual({ left: 20, right: 20 });
});

test("ほかのテーマでは、光の粒を出さない", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await expect(page.locator(".mote")).toHaveCount(0);
});

test("動きを減らす設定では、光の粒は止まって見える", async ({ page }) => {
  await openWithTheme(page, "mori");
  const mote = page.locator(".mote").first();

  await expect(mote).toBeVisible();
  await expect(mote).toHaveCSS("animation-name", "none");
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("光の粒は、ゆっくり昇りながら消えていく", async ({ page }) => {
    await openWithTheme(page, "mori");

    const path = await page
      .locator(".mote")
      .first()
      .evaluate((el) => {
        const [rise] = el.getAnimations();
        if (!rise) return null;
        // 途中から始まるずれを外して、昇り始め・半ば・終わりの手前で止めて測る
        rise.pause();
        rise.effect!.updateTiming({ delay: 0 });
        const ms = Number(rise.effect!.getTiming().duration);
        const at = (progress: number) => {
          rise.currentTime = ms * progress;
          return {
            top: el.getBoundingClientRect().top,
            opacity: Number(getComputedStyle(el).opacity),
          };
        };
        return {
          seconds: ms / 1000,
          start: at(0),
          middle: at(0.5),
          end: at(0.99),
        };
      });
    // 動きが無い(CSSが無い)ときはnull
    expect(path).not.toBeNull();
    const { seconds, start, middle, end } = path!;

    // ゆっくり。15秒より速くは昇らない
    expect(seconds).toBeGreaterThanOrEqual(15);
    // 上へ昇っていく
    expect(middle.top).toBeLessThan(start.top);
    expect(end.top).toBeLessThan(middle.top);
    // 半ばでは見えていて、昇りきる前に消える
    expect(middle.opacity).toBeGreaterThan(0.5);
    expect(end.opacity).toBeLessThan(0.1);
  });
});
