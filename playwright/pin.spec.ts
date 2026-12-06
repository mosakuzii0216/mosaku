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
  const pin = page.getByRole("button", { name: "買い物をピン留め" });

  // はじめは書き換えた順。あとから書いた日記が先
  await expect(titles).toHaveText(["今日の日記", "買い物"]);
  await expect(pin).toHaveAttribute("aria-pressed", "false");

  // ピン留めすると、買い物が先頭に来る
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await expect(titles).toHaveText(["買い物", "今日の日記"]);

  // 外すと、書き換えた順に戻る
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "false");
  await expect(titles).toHaveText(["今日の日記", "買い物"]);
});
