import { expect, type Page } from "@playwright/test";

// タイトルと本文を書いて、手を止める。自動で保存されるまで待つ。
export async function createMemo(page: Page, title: string, body: string) {
  await page.getByPlaceholder("タイトル").fill(title);
  await page.locator(".ProseMirror").click();
  await page.keyboard.type(body);
  await expect(page.getByText("保存しました")).toBeVisible();
}

// 「新規」を押して、白紙にする。白紙になると、本文にカーソルが移る。
// 移る前にタイトルを書き始めると、途中でカーソルが本文に移って、
// タイトルに書いたつもりの字が本文に入ってしまう。移り終わるまで待つ
export async function pressNew(page: Page) {
  await page.getByRole("button", { name: "新規" }).click();
  await expect(page.locator(".ProseMirror")).toBeFocused();
}

// メモの一覧は引き出しの中にある。ヘッダーの「一覧」を押して開く
export async function openList(page: Page) {
  await page.getByRole("button", { name: "一覧", exact: true }).click();
}

// テーマを選んだ状態で開く
export async function openWithTheme(page: Page, theme: string) {
  await page.addInitScript(
    (value) => localStorage.setItem("mosaku-theme", value),
    theme,
  );
  await page.goto("/");
  await expect(page.getByPlaceholder("タイトル")).toBeVisible();
}
