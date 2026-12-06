import { test, expect } from "@playwright/test";
import { createMemo, openList } from "./helpers";

test("ピン留めしたメモは一覧の先頭に来て、外すと書き換えた順に戻る", async ({
  page,
}) => {
  await page.goto("/");
  await createMemo(page, "買い物", "牛乳と卵");
  await page.getByRole("button", { name: "新規" }).click();
  await createMemo(page, "今日の日記", "散歩に行った");
  await openList(page);
  const titles = page.locator(".drawer .memo-title");
  const more = page.getByRole("button", { name: "買い物の操作" });

  // はじめは書き換えた順。あとから書いた日記が先
  await expect(titles).toHaveText(["今日の日記", "買い物"]);

  // 「…」からピン留めすると、買い物が先頭に来て、ピンの印が付く
  await more.click();
  await page.getByRole("button", { name: "ピン留め", exact: true }).click();
  await expect(titles).toHaveText(["買い物", "今日の日記"]);
  await expect(titles.first().locator(".pin-icon")).toBeVisible();

  // 外すと、書き換えた順に戻る
  await more.click();
  await page.getByRole("button", { name: "ピン留めを外す" }).click();
  await expect(titles).toHaveText(["今日の日記", "買い物"]);
  await expect(page.locator(".drawer .pin-icon")).toHaveCount(0);
});
