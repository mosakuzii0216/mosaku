import { test, expect, type Page } from "@playwright/test";

const letter = {
  id: "santoka-1020",
  monthDay: "10-20",
  title: "歩かない日はさみしい",
  author: "種田山頭火",
  work: "行乞記",
  dateLine: "十月廿日　晴、曇、雨、そして晴",
  body: ["歩かない日はさみしい、飲まない日はさみしい、……"],
};

// 手紙の箱はまだ空なので、サーバの返事の中身だけを、この手紙に差し替えて開く
async function openWithLetter(page: Page) {
  await page.route("**/letters/today", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { letter } });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "歩かない日はさみしい 種田山頭火" })
    .click();
  return page.getByRole("dialog", { name: "今日の手紙" });
}

test("封筒を押すと手紙が開き、「返事を書く」で今日の日記のいちばん上に引いて、その下から書ける", async ({
  page,
}) => {
  const dialog = await openWithLetter(page);
  await expect(dialog).toContainText("十月廿日　晴、曇、雨、そして晴");
  await expect(dialog).toContainText("種田山頭火『行乞記』");

  await dialog.getByRole("button", { name: "返事を書く" }).click();

  await expect(dialog).toBeHidden();
  const body = page.locator(".ProseMirror");
  // いちばん上に、本文と、書いた人と作品の行を引く
  await expect(body.locator(":scope > blockquote:first-child p")).toHaveText([
    "歩かない日はさみしい、飲まない日はさみしい、……",
    "——種田山頭火『行乞記』",
  ]);
  // 引用のすぐ下の行に、そのまま書ける
  await expect(body).toBeFocused();
  await page.keyboard.type("今日は川沿いを歩いた");
  await expect(body.locator(":scope > p").first()).toHaveText(
    "今日は川沿いを歩いた",
  );
  // 引いた手紙ごと、日記に保存される
  await expect(page.getByText("保存しました")).toBeVisible();
});

test("手紙を閉じても、日記には何も足さない", async ({ page }) => {
  const dialog = await openWithLetter(page);

  await dialog.getByRole("button", { name: "今日の手紙を閉じる" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.locator(".ProseMirror blockquote")).toHaveCount(0);
});
