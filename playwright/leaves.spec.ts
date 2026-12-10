import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 葉を1枚落として、落ち始めと落ちきったところの位置を測る。
// くじ(Math.random)の目を決めて、落ちる所を決める
async function drop(page: Page, lottery: number) {
  await page.evaluate((value) => {
    Math.random = () => value;
  }, lottery);
  await page.clock.fastForward("03:00");
  const fall = page.locator(".fall");
  await expect(fall).toHaveCount(1);

  const path = await fall.evaluate((el) => {
    // 落ちる動きを止めて、落ち始め(0秒)と落ちきる直前に合わせて測る
    const [falling] = el.getAnimations();
    if (!falling) return null;
    falling.pause();
    falling.currentTime = 0;
    const start = el.getBoundingClientRect().toJSON();
    const end = Number(falling.effect!.getComputedTiming().endTime);
    falling.currentTime = end - 1;
    const bottom = el.getBoundingClientRect().toJSON();
    return { start, end: bottom };
  });
  // 動きが無い(CSSが無い)ときはnull
  expect(path).not.toBeNull();
  return path!;
}

test("昼の縁側では、障子の陽だまりに、紅葉の枝の影が本文の奥に映る", async ({
  page,
}) => {
  await openWithTheme(page, "hiru");
  // 手前の枝3本と奥の枝1本、葉のかたまり9つ
  await expect(page.locator(".leaves .bough")).toHaveCount(4);
  await expect(page.locator(".leaves .twig")).toHaveCount(9);

  // 絵の書き方を1か所でも間違えると、ブラウザは絵をまるごと捨てて、
  // noneになる。buildもvitestも通るので、ここで捕まえる
  for (const shape of await page.locator(".bough, .twig").all()) {
    await expect(shape).toHaveCSS(
      "background-image",
      /^url\("data:image\/svg\+xml,/,
    );
  }
  // 障子の桟の影と同じく、斜めに伸びる
  await expect(page.locator(".leaves")).toHaveCSS(
    "transform",
    /^matrix\(1, 0, -0\.36/,
  );
  // 本文より奥。飾りなので、読み上げにも出さない
  await expect(page.locator(".leaves")).toHaveCSS("z-index", "-1");
  await expect(page.locator(".leaves")).toHaveAttribute("aria-hidden", "true");
});

test("ほかのテーマでは、葉の影を出さない", async ({ page }) => {
  await openWithTheme(page, "mori");

  await expect(page.locator(".leaves")).toHaveCount(0);
});

test("動きを減らす設定では、余白に葉は落ちない", async ({ page }) => {
  await page.clock.install();
  await openWithTheme(page, "hiru");

  await page.clock.fastForward("10:00");
  await expect(page.locator(".fall")).toHaveCount(0);
});

test("動きを減らす設定では、葉の影は揺れずに止まる", async ({ page }) => {
  await openWithTheme(page, "hiru");
  await expect(page.locator(".bough")).toHaveCount(4);

  for (const shape of await page.locator(".bough, .twig").all()) {
    await expect(shape).toHaveCSS("animation-name", "none");
  }
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("枝は21秒に2回吹く風で揺れて、葉のかたまりはいつも細かくそよぐ", async ({
    page,
  }) => {
    await openWithTheme(page, "hiru");
    const boughs = page.locator(".bough");
    await expect(boughs).toHaveCount(4);

    for (const bough of await boughs.all()) {
      await expect(bough).toHaveCSS("animation-name", "hiru-gust");
      await expect(bough).toHaveCSS("animation-duration", "21s");
    }
    const twig = page.locator(".twig").first();
    await expect(twig).toHaveCSS("animation-name", "hiru-sway, hiru-shimmer");

    // 手前の枝も葉のかたまりも、少し待つと傾きが変わる
    for (const shape of [boughs.nth(1), twig]) {
      const tilt = () => shape.evaluate((el) => getComputedStyle(el).transform);
      const before = await tilt();
      await expect.poll(tilt).not.toBe(before);
    }
  });

  test("ときどき、右の余白に葉が1枚、本文から離れたところをゆっくり落ちる", async ({
    page,
  }) => {
    await page.clock.install();
    await openWithTheme(page, "hiru");
    const text = (await page.locator(".editor").boundingBox())!;

    // くじの目が大きいと、右の余白に落ちる
    const { start, end } = await drop(page, 0.99);

    expect(start.left).toBeGreaterThanOrEqual(text.x + text.width);
    // まっすぐ下へ、画面の高さの7割を落ちる
    expect(end.left).toBe(start.left);
    expect(end.top - start.top).toBeCloseTo(
      page.viewportSize()!.height * 0.7,
      0,
    );
  });

  test("左の余白にも落ちる", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "hiru");
    const text = (await page.locator(".editor").boundingBox())!;

    const { start } = await drop(page, 0.3);

    expect(start.right).toBeLessThanOrEqual(text.x);
  });

  test("葉は、落ちきると消える", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "hiru");

    await page.clock.fastForward("03:00");
    const fall = page.locator(".fall");
    await expect(fall).toHaveCount(1);
    // 10秒ほど待つかわりに、落ちる動きを終わりまで進める
    await fall.evaluate((el) => el.getAnimations()[0].finish());
    await expect(fall).toHaveCount(0);
  });
});

test.describe("スマホ", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });

  test("スマホでは、葉は文章の下に落ちる", async ({ page }) => {
    await page.clock.install();
    await openWithTheme(page, "hiru");
    const text = (await page.locator(".editor").boundingBox())!;

    const { start } = await drop(page, 0.3);

    expect(start.top).toBeGreaterThanOrEqual(text.y + text.height);
  });
});
