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
