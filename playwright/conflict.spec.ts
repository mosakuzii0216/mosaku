import { test, expect } from "@playwright/test";
import { createMemo, openList } from "./helpers";

test("もう1つの画面が先に書き換えていたら、上書きせずに、別の日記に分けて知らせる", async ({
  page,
  context,
}) => {
  const title = `2台で書く ${Date.now()}`;
  const body = page.locator(".ProseMirror");
  await page.goto("/");
  await createMemo(page, title, "はじめに書いた。");

  // スマホで開いて、続きを書く
  const phone = await context.newPage();
  await phone.goto("/");
  await openList(phone);
  await phone.getByRole("button", { name: title, exact: true }).click();
  await phone.locator(".ProseMirror").click();
  await phone.keyboard.press("End");
  await phone.keyboard.type("スマホの続き。");
  await expect(phone.getByText("更新しました")).toBeVisible();

  // PCは、スマホで書いたことを知らないまま続きを書く
  await body.click();
  await page.keyboard.press("End");
  await page.keyboard.type("PCの続き。");
  const notice = page.getByRole("alert");
  await expect(notice).toContainText("ほかの画面で先に書き換えられていました");
  // 書いている途中でも、端まで見える所に出る
  await expect(notice).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("保存しました")).toBeVisible();
  await expect(body).toHaveText("はじめに書いた。PCの続き。");

  // 両方とも、一覧に残っている
  await openList(page);
  const items = page.getByRole("button", { name: title, exact: true });
  await expect(items).toHaveCount(2);
  await items.last().click();
  await expect(body).toHaveText("はじめに書いた。スマホの続き。");
});

test("3万5千字の日記も保存できる", async ({ page }) => {
  const long = "あ".repeat(35_000);
  await page.goto("/");
  await page.locator(".ProseMirror").click();
  await page.keyboard.insertText(long);
  await expect(page.getByText("保存しました")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "前の日記" }).click();
  await expect(page.locator(".ProseMirror")).toHaveText(long);
});
