import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { createMemo, pressNew } from "./helpers";

test("日記を全部、1つのファイルにダウンロードできる", async ({ page }) => {
  await page.goto("/");
  await createMemo(page, "1つめの日記", "朝の散歩");
  await pressNew(page);
  await createMemo(page, "2つめの日記", "夜の散歩");

  await page.getByRole("button", { name: "設定" }).click();
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "日記を全部ダウンロード" }).click();
  const download = await waiting;

  expect(download.suggestedFilename()).toMatch(/^日記-\d{4}-\d\d-\d\d\.html$/);
  // ファイルだけを開いて、書いた順に読める
  await page.setContent(await readFile(await download.path(), "utf8"));
  await expect(page.getByRole("heading")).toHaveText([
    "1つめの日記",
    "2つめの日記",
  ]);
  await expect(page.getByText("朝の散歩")).toBeVisible();
  await expect(page.getByText("夜の散歩")).toBeVisible();
});
