import { test, expect } from "@playwright/test";
import { createMemo } from "./helpers";

test("PCでは、開いたらそのまま本文を書ける", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".ProseMirror")).toBeFocused();
  await page.keyboard.type("開いてすぐ書いた");
  await expect(page.locator(".ProseMirror")).toHaveText("開いてすぐ書いた");
});

test("PCでは、「新規」を押したらそのまま本文を書ける", async ({ page }) => {
  await page.goto("/");
  await createMemo(page, `新規 ${Date.now()}`, "前の日記");

  await page.getByRole("button", { name: "新規" }).click();

  await expect(page.locator(".ProseMirror")).toBeFocused();
  await page.keyboard.type("続けて書いた");
  await expect(page.locator(".ProseMirror")).toHaveText("続けて書いた");
});

test.describe("スマホ", () => {
  // 指で触る画面。マウスを乗せること(hover)ができない
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("開いても、急にキーボードを出さない", async ({ page }) => {
    await page.goto("/");
    // 一言が出るころには、PCならもう本文にカーソルがある
    await expect(page.locator(".memo-word")).toBeVisible();
    await page.waitForTimeout(500);

    await expect(page.locator(".ProseMirror")).not.toBeFocused();
  });
});
