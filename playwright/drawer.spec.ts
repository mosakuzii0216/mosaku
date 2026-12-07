import { test, expect, type Page } from "@playwright/test";
import { openList } from "./helpers";

// 一覧とゴミ箱に、引き出しからあふれるくらいのメモを並べる
async function fillDrawer(page: Page) {
  const now = new Date().toISOString();
  const memo = (title: string, trashedAt: string | null) => ({
    id: title,
    title,
    content: { type: "doc", content: [] },
    createdAt: now,
    updatedAt: now,
    trashedAt,
    pinnedAt: null,
    contentText: "本文",
  });
  const memos = Array.from({ length: 30 }, (_, i) =>
    memo(`メモ ${i + 1}`, null),
  );
  const trashed = Array.from({ length: 20 }, (_, i) =>
    memo(`捨てた ${i + 1}`, now),
  );
  await page.route("**/memos", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ json: memos })
      : route.continue(),
  );
  await page.route("**/memos/trash", (route) =>
    route.fulfill({ json: trashed }),
  );
}

test("メモが多くても、「書いた日」と「ゴミ箱」は下まで送らずに見える", async ({
  page,
}) => {
  await fillDrawer(page);
  await page.goto("/");
  await openList(page);

  await expect(
    page.getByRole("button", { name: "書いた日 ▼" }),
  ).toBeInViewport();
  await expect(page.getByRole("button", { name: /ゴミ箱/ })).toBeInViewport();
});

test("一覧は引き出しの中で送れて、いちばん下のメモまで届く", async ({
  page,
}) => {
  await fillDrawer(page);
  await page.goto("/");
  await openList(page);

  await page.getByRole("button", { name: "メモ 1", exact: true }).hover();
  await page.mouse.wheel(0, 3000);

  await expect(
    page.getByRole("button", { name: "メモ 30", exact: true }),
  ).toBeInViewport();
});

test("ゴミ箱を開いて中が長くても、一覧は隠れない", async ({ page }) => {
  await fillDrawer(page);
  await page.goto("/");
  await openList(page);

  await page.getByRole("button", { name: /ゴミ箱/ }).click();

  await expect(
    page.getByRole("button", { name: "メモ 1", exact: true }),
  ).toBeInViewport();
});

test("「…」の横並びはEscで閉じる。もう一度Escを押すと、引き出しが閉じる", async ({
  page,
}) => {
  await fillDrawer(page);
  await page.goto("/");
  await openList(page);
  const drawer = page.getByRole("dialog", { name: "メモ一覧" });

  await page.getByRole("button", { name: "メモ 1の操作" }).click();
  await expect(
    page.getByRole("button", { name: "削除", exact: true }),
  ).toBeVisible();

  // 1回目は横並びだけ閉じる。引き出しは開いたまま
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "削除", exact: true }),
  ).toBeHidden();
  await expect(drawer).toBeVisible();

  // 2回目で引き出しが閉じる
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});
