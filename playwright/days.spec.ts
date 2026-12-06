import { test, expect, type Page } from "@playwright/test";
import { createMemo } from "./helpers";

// 日記を3つ書く。書いた順に、1つめがいちばん古い。書き終えたら3つめを開いている
async function writeThree(page: Page) {
  await page.goto("/");
  await createMemo(page, "1つめ", "いちばん古い日記");
  await page.getByRole("button", { name: "新規" }).click();
  await createMemo(page, "2つめ", "まんなかの日記");
  await page.getByRole("button", { name: "新規" }).click();
  await createMemo(page, "3つめ", "いちばん新しい日記");
}

test("前の日記へさかのぼって、また次の日記へ戻れる", async ({ page }) => {
  await writeThree(page);
  const title = page.getByPlaceholder("タイトル");
  const prev = page.getByRole("button", { name: "前の日記" });
  const next = page.getByRole("button", { name: "次の日記" });

  await prev.click();
  await expect(title).toHaveValue("2つめ");
  await prev.click();
  await expect(title).toHaveValue("1つめ");
  // いちばん古い日記より前は無い
  await expect(prev).toBeHidden();

  await next.click();
  await expect(title).toHaveValue("2つめ");
  await expect(page.locator(".ProseMirror")).toHaveText("まんなかの日記");
});

test("いちばん新しい日記の次は、白紙のページ", async ({ page }) => {
  await writeThree(page);
  const title = page.getByPlaceholder("タイトル");
  const next = page.getByRole("button", { name: "次の日記" });

  await next.click();
  await expect(title).toHaveValue("");
  // 「新規」と同じく、そのまま本文に書き始められる
  await expect(page.locator(".ProseMirror")).toBeFocused();
  // 白紙のページより先は無い
  await expect(next).toBeHidden();

  // 前へ戻れば、いちばん新しい日記
  await page.getByRole("button", { name: "前の日記" }).click();
  await expect(title).toHaveValue("3つめ");
});

test("はじめて開いたときは、送る先が無いので矢印を出さない", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByPlaceholder("タイトル")).toBeVisible();

  await expect(page.getByRole("button", { name: "前の日記" })).toBeHidden();
  await expect(page.getByRole("button", { name: "次の日記" })).toBeHidden();
});
