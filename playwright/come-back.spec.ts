import { test, expect } from "@playwright/test";
import { createMemo, openList } from "./helpers";

test("ほかの画面で書き換えた日記は、戻ってきたら新しい中身に変わる", async ({
  page,
  context,
}) => {
  const title = `2台 ${Date.now()}`;
  await page.goto("/");
  await createMemo(page, title, "PCで書いた。");

  // 同じ人が、もう1つの画面で続きを書く
  const phone = await context.newPage();
  await phone.goto("/");
  await openList(phone);
  await phone.getByRole("button", { name: title, exact: true }).click();
  await phone.locator(".ProseMirror").click();
  await phone.keyboard.press("End");
  await phone.keyboard.type("スマホで続きを書いた。");
  await expect(phone.getByText("更新しました")).toBeVisible();

  // PCの画面に戻ってくる
  await page.bringToFront();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const body = page.locator(".ProseMirror");
  await expect(body).toHaveText("PCで書いた。スマホで続きを書いた。");

  // 本文を触っていたなら、そのまま終わりから書ける
  await page.keyboard.type("PCに戻って書いた。");
  await expect(body).toHaveText(
    "PCで書いた。スマホで続きを書いた。PCに戻って書いた。",
  );
});

test("はじめの読み込みに失敗したら、「日記が無い」と見せずに、10秒おきに試す", async ({
  page,
}) => {
  const title = `読めない ${Date.now()}`;
  await page.goto("/");
  await createMemo(page, title, "ちゃんとある日記");

  await page.route(/\/memos(\/|$)/, (route) => route.abort());
  await page.reload();
  await expect(page.getByText("日記を読み込めていません")).toBeVisible();
  await openList(page);
  await expect(page.getByText("書いたメモは、ここに並びます")).toBeHidden();

  // つながったら、読み直さなくても一覧に出る
  await page.unroute(/\/memos(\/|$)/);
  await expect(
    page.getByRole("button", { name: title, exact: true }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("日記を読み込めていません")).toBeHidden();
});
