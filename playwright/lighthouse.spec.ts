import { test, expect } from "@playwright/test";
import { openWithTheme } from "./helpers";

test("岬の灯台では、空と海を描く", async ({ page }) => {
  await openWithTheme(page, "misaki");

  // 背景の絵の書き方を1か所でも間違えると、ブラウザは絵をまるごと捨てて、
  // noneになる。buildもvitestも通るので、ここで捕まえる
  const background = await page.evaluate(
    () => getComputedStyle(document.body, "::before").backgroundImage,
  );
  // 手前から、水平線の光・波の筋・空と海
  expect(background).toMatch(
    /^radial-gradient\(.*repeating-linear-gradient\(.*linear-gradient\(/,
  );
});

test("岬の灯台では、灯台が水平線に立ち、灯は水平線の光の上にともる", async ({
  page,
}) => {
  await openWithTheme(page, "misaki");
  const cape = page.locator(".cape");
  await expect(cape).toHaveCount(1);

  const { width, height } = page.viewportSize()!;
  const box = (await cape.boundingBox())!;
  const lamp = (await page.locator(".lamp circle").boundingBox())!;
  // 箱の下の端が、水平線(上から76%)
  expect(box.y + box.height).toBeCloseTo(height * 0.76, 0);
  // 灯の真ん中が、水平線のほのかな光と同じ、左から80%
  expect(lamp.x + lamp.width / 2).toBeCloseTo(width * 0.8, 0);
  // 本文より奥。飾りなので、読み上げにも出さない
  await expect(cape).toHaveCSS("z-index", "-1");
  await expect(cape).toHaveAttribute("aria-hidden", "true");
});

test("光の筋は、灯台の箱の外まで描いて、画面の左の端に届く", async ({
  page,
}) => {
  await openWithTheme(page, "misaki");
  await expect(page.locator(".cape")).toHaveCount(1);

  // 箱の外を切らない
  await expect(page.locator(".cape")).toHaveCSS("overflow", "visible");
  const beam = (await page.locator(".beam").boundingBox())!;
  expect(beam.x).toBeLessThanOrEqual(0);
});

test("ほかのテーマでは、灯台を出さない", async ({ page }) => {
  await openWithTheme(page, "yoru");

  await expect(page.locator(".cape")).toHaveCount(0);
});

test("AIの席を開いても、灯台は席に隠れない", async ({ page }) => {
  await openWithTheme(page, "misaki");
  await page.getByRole("button", { name: "AI", exact: true }).click();

  const pane = (await page.locator(".ai-pane").boundingBox())!;
  const lamp = (await page.locator(".lamp circle").boundingBox())!;
  // 灯の光の輪が、まるごと席の左に収まる
  expect(lamp.x + lamp.width).toBeLessThanOrEqual(pane.x);
  // 水平線のほのかな光も、灯台と一緒に寄る
  const glow = await page.evaluate(
    () => getComputedStyle(document.body, "::before").backgroundImage,
  );
  expect(glow).toContain("at calc(100% - 480px) 76%");
});
