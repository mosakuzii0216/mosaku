import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 街の灯の置き場所。本文の左右どちらの余白にあるか、地平より下にあるか
const placeLights = (page: Page) =>
  page.evaluate(() => {
    const text = document.querySelector(".editor")!.getBoundingClientRect();
    const pane = document.querySelector(".ai-pane")?.getBoundingClientRect();
    const lights = [
      ...document.querySelectorAll(".window-light, .street-light"),
    ].map((el) => el.getBoundingClientRect());
    // 地平は、上から89%のところ
    const horizon = window.innerHeight * 0.89;
    return {
      left: lights.filter((light) => light.right <= text.left).length,
      right: lights.filter(
        (light) =>
          light.left >= text.right && light.right <= (pane?.left ?? Infinity),
      ).length,
      belowHorizon: lights.every(
        (light) => light.top >= horizon && light.bottom <= window.innerHeight,
      ),
    };
  });

test("暁の丘では、地平の下の街に、灯が30ある。本文に重ならず、左右の余白に15ずつ", async ({
  page,
}) => {
  await openWithTheme(page, "asa");
  await expect(page.locator(".town > *")).toHaveCount(30);

  expect(await placeLights(page)).toEqual({
    left: 15,
    right: 15,
    belowHorizon: true,
  });
  // 飾りなので、読み上げには出さない
  await expect(page.locator(".town")).toHaveAttribute("aria-hidden", "true");
});

test("AIの席を開いて本文が左に寄っても、灯は本文にも席にも重ならない", async ({
  page,
}) => {
  await openWithTheme(page, "asa");

  await page.getByRole("button", { name: "AI", exact: true }).click();
  await expect(page.locator(".ai-pane")).toBeVisible();

  expect(await placeLights(page)).toEqual({
    left: 15,
    right: 15,
    belowHorizon: true,
  });
});

test("ほかのテーマでは、街の灯を出さない", async ({ page }) => {
  await openWithTheme(page, "mori");

  await expect(page.locator(".town")).toHaveCount(0);
});

test("動きを減らす設定では、窓の灯は消えたまま、街灯だけがついている", async ({
  page,
}) => {
  await openWithTheme(page, "asa");
  const windows = page.locator(".window-light");
  const streets = page.locator(".street-light");
  await expect(windows).toHaveCount(24);
  await expect(streets).toHaveCount(6);

  for (const light of await windows.all()) {
    await expect(light).toHaveCSS("animation-name", "none");
    await expect(light).toHaveCSS("opacity", "0");
  }
  for (const light of await streets.all()) {
    await expect(light).toHaveCSS("animation-name", "none");
    await expect(light).toHaveCSS("opacity", "0.6");
  }
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("窓の灯は、一回りの6割ほどついていて、そのあと消える", async ({
    page,
  }) => {
    await openWithTheme(page, "asa");
    const light = page.locator(".window-light").first();
    await expect(light).toHaveCSS("animation-name", "asa-window");

    const looks = await light.evaluate((el) => {
      // 始まりのずれを無くして、一回りのうちどこにいるか(0〜1)で、明るさを測る
      const [cycle] = el.getAnimations();
      cycle.pause();
      cycle.effect!.updateTiming({ delay: 0 });
      const { duration } = cycle.effect!.getComputedTiming();
      const at = (progress: number) => {
        cycle.currentTime = Number(duration) * progress;
        return Number(getComputedStyle(el).opacity);
      };
      return { start: at(0), lit: at(0.3), later: at(0.6), off: at(0.8) };
    });
    expect(looks).toEqual({ start: 0, lit: 0.9, later: 0.9, off: 0 });
  });

  test("窓ごとに、ついて消える間合いがずれている。そろって点いたり消えたりしない", async ({
    page,
  }) => {
    await openWithTheme(page, "asa");
    const timings = await page.locator(".window-light").evaluateAll((els) =>
      els.map((el) => {
        const { duration, delay } = el.getAnimations()[0].effect!.getTiming();
        return `${duration}/${delay}`;
      }),
    );

    expect(new Set(timings).size).toBe(24);
  });

  test("街灯は、明るさがゆっくり揺れる", async ({ page }) => {
    await openWithTheme(page, "asa");
    const light = page.locator(".street-light").first();
    await expect(light).toHaveCSS("animation-name", "asa-street");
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

  test("余白が無いので、画面の下の帯いっぱいに灯がともる", async ({ page }) => {
    await openWithTheme(page, "asa");
    const lights = await page
      .locator(".town > *")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));

    // 左の端から右の端まで、散らばっている
    expect(Math.min(...lights.map((light) => light.left))).toBeLessThan(40);
    expect(Math.max(...lights.map((light) => light.right))).toBeGreaterThan(
      350,
    );
    // どれも、地平より下
    for (const light of lights) {
      expect(light.top).toBeGreaterThanOrEqual(844 * 0.89);
      expect(light.bottom).toBeLessThanOrEqual(844);
    }
  });
});
