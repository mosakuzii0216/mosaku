import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 光の筋と灯の動きを止めて、ms(ミリ秒)目に合わせる。
// 光の筋の左右の端と、灯の真ん中、灯の明るさを測る
async function at(page: Page, ms: number) {
  return page.evaluate((time) => {
    const beam = document.querySelector(".beam")!;
    const lamp = document.querySelector(".lamp")!;
    for (const motion of [...beam.getAnimations(), ...lamp.getAnimations()]) {
      motion.pause();
      motion.currentTime = time;
    }
    const line = beam.getBoundingClientRect();
    const glow = lamp.querySelector("circle")!.getBoundingClientRect();
    return {
      left: line.left,
      right: line.right,
      lampX: glow.left + glow.width / 2,
      brightness: Number(getComputedStyle(lamp).opacity),
    };
  }, ms);
}

test("動きを減らす設定では、光の筋は左へ伸びたまま、灯もほのかなまま止まる", async ({
  page,
}) => {
  await openWithTheme(page, "misaki");
  await expect(page.locator(".cape")).toHaveCount(1);

  await expect(page.locator(".beam")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".lamp")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".lamp")).toHaveCSS("opacity", "0.45");
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test.beforeEach(async ({ page }) => {
    await openWithTheme(page, "misaki");
    await expect(page.locator(".cape")).toHaveCount(1);
  });

  test("光の筋と灯は、同じ12秒で一回りする", async ({ page }) => {
    await expect(page.locator(".beam")).toHaveCSS("animation-duration", "12s");
    await expect(page.locator(".lamp")).toHaveCSS("animation-duration", "12s");
  });

  test("光の筋は、3秒目に左へいちばん長く、9秒目に右へいちばん長く伸びる", async ({
    page,
  }) => {
    const { width } = page.viewportSize()!;

    // 3秒目。灯から左へ、画面の左の端まで
    const left = await at(page, 3000);
    expect(left.right).toBeCloseTo(left.lampX, 0);
    expect(left.left).toBeLessThanOrEqual(0);

    // 9秒目。左へ伸びた筋を裏返して、灯から右へ、画面の右の端まで
    const right = await at(page, 9000);
    expect(right.left).toBeCloseTo(right.lampX, 0);
    expect(right.right).toBeGreaterThanOrEqual(width);
  });

  test("こっちを向いた6秒目だけ、筋が縮んで、灯がいちばん強く光る", async ({
    page,
  }) => {
    // 奥を向いた0秒目は、筋が縮んで、灯はほのか
    const away = await at(page, 0);
    expect(away.right - away.left).toBeLessThan(1);
    expect(away.brightness).toBeCloseTo(0.45);

    // こっちを向いた6秒目は、筋が縮んで、灯がいちばん強い
    const facing = await at(page, 6000);
    expect(facing.right - facing.left).toBeLessThan(1);
    expect(facing.brightness).toBe(1);
  });
});
