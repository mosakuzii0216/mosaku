import { test, expect, type Page } from "@playwright/test";
import { openWithTheme } from "./helpers";

// 周りと、書いた字と、保存の知らせが、それぞれどう見えているか
const looks = (page: Page) =>
  page.evaluate(() => {
    const look = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) return "無い";
      const opacity = Number(getComputedStyle(el).opacity);
      // 薄くても、どこに何があるかは分かる濃さ
      if (opacity > 0 && opacity <= 0.3) return "薄い";
      return opacity === 1 ? "そのまま" : `opacity ${opacity}`;
    };
    return {
      ヘッダー: look(".app-head"),
      日付: look(".memo-date"),
      一言: look(".memo-word"),
      新規: look(".editor-actions"),
      タイトル: look(".title-input"),
      本文: look(".ProseMirror"),
      保存の知らせ: look(".memo-status"),
    };
  });

const QUIET = { ヘッダー: "薄い", 日付: "薄い", 一言: "薄い", 新規: "薄い" };
const AWAKE = {
  ヘッダー: "そのまま",
  日付: "そのまま",
  一言: "そのまま",
  新規: "そのまま",
};

// 日付の濃さを変えるときに、何秒かけるか。waitは、変わり始めるまでに待つ秒数
const fadeOf = (page: Page) =>
  page.locator(".memo-date").evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      seconds: parseFloat(style.transitionDuration),
      wait: parseFloat(style.transitionDelay),
    };
  });

// 本文を押して、書き始める
async function startWriting(page: Page, text = "きょうは、ゆっくり書けた。") {
  await page.locator(".ProseMirror").click();
  await page.keyboard.type(text);
}

test("本文を打ち始めると、周りが薄くなる。書いた字と保存の知らせはそのまま", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  await page.getByPlaceholder("タイトル").fill("静かな夜");
  await startWriting(page);
  // 保存されて、新規のボタンも出るまで待つ
  await expect(page.getByText("保存しました")).toBeVisible();

  await expect
    .poll(() => looks(page))
    .toEqual({
      ...QUIET,
      タイトル: "そのまま",
      本文: "そのまま",
      保存の知らせ: "そのまま",
    });
});

test("タイトルが空なら、タイトルの欄も薄くなる", async ({ page }) => {
  await openWithTheme(page, "mori");
  await startWriting(page);

  await expect.poll(() => looks(page)).toMatchObject({ タイトル: "薄い" });
});

test("マウスを動かすと、元に戻る", async ({ page }) => {
  await openWithTheme(page, "mori");
  await startWriting(page);
  await expect.poll(() => looks(page)).toMatchObject(QUIET);

  await page.mouse.move(20, 300, { steps: 5 });

  await expect.poll(() => looks(page)).toMatchObject(AWAKE);
});

test("マウスが止まったまま書き進めて、画面が送られても、薄いまま", async ({
  page,
}) => {
  await openWithTheme(page, "mori");
  await startWriting(page);
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Enter");
    await page.keyboard.type("きょうは、ゆっくり書けた。");
  }

  // 画面が送られている
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect.poll(() => looks(page)).toMatchObject(QUIET);
});

test("タイトルを打っているあいだは、薄くならない", async ({ page }) => {
  await openWithTheme(page, "mori");
  await page.getByPlaceholder("タイトル").click();
  await page.keyboard.type("静かな夜");

  await expect.poll(() => looks(page)).toMatchObject(AWAKE);
});

test("本文から離れると、元に戻る", async ({ page }) => {
  await openWithTheme(page, "mori");
  await startWriting(page);
  await expect.poll(() => looks(page)).toMatchObject(QUIET);

  // キーボードで、タイトルの欄へ戻る
  await page.keyboard.press("Shift+Tab");

  await expect(page.getByPlaceholder("タイトル")).toBeFocused();
  await expect.poll(() => looks(page)).toMatchObject(AWAKE);
});

test.describe("スマホ", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("本文に触れると、元に戻る", async ({ page }) => {
    await openWithTheme(page, "mori");
    await page.locator(".ProseMirror").tap();
    await page.keyboard.type("きょうは、ゆっくり書けた。");
    await expect.poll(() => looks(page)).toMatchObject(QUIET);

    await page.locator(".ProseMirror").tap();

    await expect.poll(() => looks(page)).toMatchObject(AWAKE);
  });
});

test("動きを減らす設定では、薄くなるのも戻るのも、すぐ", async ({ page }) => {
  await openWithTheme(page, "mori");
  await startWriting(page);
  await expect.poll(() => looks(page)).toMatchObject(QUIET);

  expect(await fadeOf(page)).toEqual({ seconds: 0, wait: 0 });
});

test.describe("動きを減らさない設定", () => {
  test.use({ reducedMotion: "no-preference" });

  test("書き始めると、少し間をおいてゆっくり薄くなる。マウスを動かすと、すぐ戻る", async ({
    page,
  }) => {
    await openWithTheme(page, "mori");
    await startWriting(page);

    // 薄くなるときは、少し待ってから、1秒より長くかける
    await expect.poll(() => looks(page)).toMatchObject(QUIET);
    const fading = await fadeOf(page);
    expect(fading.seconds).toBeGreaterThanOrEqual(1);
    expect(fading.wait).toBeGreaterThan(0);

    await page.mouse.move(20, 300, { steps: 5 });

    // 戻るときは、待たずに0.5秒まで
    await expect.poll(() => looks(page)).toMatchObject(AWAKE);
    const waking = await fadeOf(page);
    expect(waking.seconds).toBeLessThanOrEqual(0.5);
    expect(waking.wait).toBe(0);
  });
});
