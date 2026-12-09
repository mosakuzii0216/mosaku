import { test, expect } from "@playwright/test";
import { openWithTheme } from "./helpers";

test("霧の森では、光の筋が3本、アイコンと同じ「\\」の向きで、本文の奥に画面いっぱいに差す", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  await expect(page.locator(".ray")).toHaveCount(3);

  const { width, height } = page.viewportSize()!;
  const screen = { x: 0, y: 0, width, height };
  expect(await page.locator(".rays").boundingBox()).toEqual(screen);
  // 下の方の色は、ミント・クリーム・桃色
  const colors = ["110, 236, 190", "255, 236, 165", "255, 150, 112"];
  for (const [i, ray] of (await page.locator(".ray").all()).entries()) {
    expect(await ray.boundingBox()).toEqual(screen);
    // 形は、左上から右下へ差す「\」(68度の帯)
    await expect(ray).toHaveCSS("mask-image", /^linear-gradient\(68deg, /);
    // 筋に沿って、上は白く、下は筋ごとの色
    await expect(ray).toHaveCSS(
      "background-image",
      new RegExp(
        `^linear-gradient\\(158deg, rgba\\(255, 255, 255, 0\\.33\\), rgba\\(${colors[i]}, 0\\.29\\)`,
      ),
    );
  }
  // 森の空気(body::before)には、もう筋を描かない。筋はここの3本だけ
  const air = await page.evaluate(
    () => getComputedStyle(document.body, "::before").backgroundImage,
  );
  expect(air.match(/linear-gradient/g)).toHaveLength(1);
  // 本文より奥。飾りなので、読み上げにも出さない
  await expect(page.locator(".rays")).toHaveCSS("z-index", "-1");
  await expect(page.locator(".rays")).toHaveAttribute("aria-hidden", "true");
});

test("ほかのテーマでは、光の筋を出さない", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await expect(page.locator(".ray")).toHaveCount(0);
});

test("動きを減らす設定では、光の筋はふだんの薄さのまま、明るくならない", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  const rays = page.locator(".ray");
  await expect(rays).toHaveCount(3);

  for (const ray of await rays.all()) {
    await expect(ray).toHaveCSS("opacity", "0.375");
    await expect(ray).toHaveCSS("animation-name", "none");
  }
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("光の筋は、3本がそれぞれの間合いで、ゆっくり明るくなったり暗くなったりする", async ({
    page,
  }) => {
    await openWithTheme(page, "mori");
    const rays = page.locator(".ray");
    await expect(rays).toHaveCount(3);

    const seconds = await rays.evaluateAll((els) =>
      els.map((el) => parseFloat(getComputedStyle(el).animationDuration)),
    );
    // ゆっくり。どの筋も、10秒以上かけて明るくなる
    for (const s of seconds) expect(s).toBeGreaterThanOrEqual(10);
    // 3本とも間合いが違う。そろうと、画面全体が明滅して見える
    expect(new Set(seconds).size).toBe(3);

    const brightness = () =>
      rays.first().evaluate((el) => getComputedStyle(el).opacity);
    const before = await brightness();
    await expect.poll(brightness).not.toBe(before);
  });
});
