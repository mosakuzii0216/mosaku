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

test("動きを減らす設定では、開いたときの暁闇のまま止まる。星も消えず、またたかない", async ({
  page,
}) => {
  await openWithTheme(page, "asa");
  const dawn = page.locator(".dawn");
  const star = page.locator(".dawn-star").first();

  await expect(dawn).toHaveCSS("animation-name", "none");
  await expect(dawn).toHaveCSS("opacity", "0");
  await expect(star).toHaveCSS("animation-name", "none");
  await expect(star.locator("span")).toHaveCSS("animation-name", "none");
  await expect(star.locator("span")).not.toHaveCSS("opacity", "0");
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("夜は、開いてから10分かけて一度だけ明けて、明けたらそのまま", async ({
    page,
  }) => {
    await openWithTheme(page, "asa");
    const dawn = page.locator(".dawn");
    await expect(dawn).toHaveCSS("animation-name", "asa-dawn");

    const look = await dawn.evaluate((el) => {
      // 明けていく動きを止めて、開いたときと、明けきったあとに合わせて測る
      const [rise] = el.getAnimations();
      rise.pause();
      rise.currentTime = 0;
      const opened = getComputedStyle(el).opacity;
      rise.finish();
      const { endTime, iterations } = rise.effect!.getComputedTiming();
      return {
        opened,
        endTime,
        iterations,
        after: getComputedStyle(el).opacity,
      };
    });
    expect(look).toEqual({
      opened: "0",
      endTime: 10 * 60_000,
      iterations: 1,
      after: "1",
    });
  });

  test("星は、暗いものから1つずつ消えて、明けきるまでに全部消える", async ({
    page,
  }) => {
    await openWithTheme(page, "asa");
    const stars = page.locator(".dawn-star");
    await expect(stars).toHaveCount(16);

    const fades = await stars.evaluateAll((els) =>
      els.map((el) => {
        const [fade] = el.getAnimations();
        const { delay, endTime } = fade.effect!.getComputedTiming();
        fade.finish();
        // 型の上では空かもしれないので、数にしてから比べる
        return {
          size: el.getBoundingClientRect().width,
          start: Number(delay),
          end: Number(endTime),
          after: getComputedStyle(el).opacity,
        };
      }),
    );
    // 開いてから2分は、どの星も消え始めない
    expect(Math.min(...fades.map((fade) => fade.start))).toBe(2 * 60_000);
    // 夜が明けきる10分までに、全部消える。消えたら、そのまま
    expect(Math.max(...fades.map((fade) => fade.end))).toBe(10 * 60_000);
    expect(fades.map((fade) => fade.after)).toEqual(Array(16).fill("0"));
    // 1つずつ、暗い(小さい)星から順に
    const sizes = fades
      .sort((a, b) => a.start - b.start)
      .map((fade) => fade.size);
    expect(new Set(fades.map((fade) => fade.start)).size).toBe(16);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  });

  test("星は、消えるまでまたたく", async ({ page }) => {
    await openWithTheme(page, "asa");
    const light = page.locator(".dawn-star span").first();
    await expect(light).toHaveCSS("animation-name", "asa-twinkle");
    const brightness = () =>
      light.evaluate((el) => getComputedStyle(el).opacity);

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

  test("明けていく空は、地平より上に、画面の幅いっぱいに重なる", async ({
    page,
  }) => {
    await openWithTheme(page, "asa");
    const dawn = (await page.locator(".dawn").boundingBox())!;

    expect([dawn.x, dawn.y, dawn.width]).toEqual([0, 0, 390]);
    // 地平は、上から89%のところ
    expect(dawn.height).toBeCloseTo(844 * 0.89, 0);
  });
});
