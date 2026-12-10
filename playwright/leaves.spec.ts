import { test, expect } from "@playwright/test";
import { openWithTheme } from "./helpers";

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
});
