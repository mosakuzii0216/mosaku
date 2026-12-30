import { test, expect } from "@playwright/test";
import { createMemo, pressNew } from "./helpers";

test("別の日記を開いて⌘Zを押しても、前の日記の本文に変わらない", async ({
  page,
}) => {
  const body = page.locator(".ProseMirror");
  await page.goto("/");
  await createMemo(page, "1つめ", "1つめの本文");
  await pressNew(page);
  await createMemo(page, "2つめ", "2つめの本文");
  await page.getByRole("button", { name: "前の日記" }).click();
  await expect(body).toHaveText("1つめの本文");

  await body.click();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(body).toHaveText("1つめの本文");

  // 今の日記で書いた分だけが、元に戻る
  await page.keyboard.press("End");
  await page.keyboard.type("と、書き足した分");
  await expect(body).toHaveText("1つめの本文と、書き足した分");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(body).toHaveText("1つめの本文");
});
