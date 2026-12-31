import { test, expect, type Page } from "@playwright/test";
import { createMemo, openList } from "./helpers";

// 日記を読み書きするAPI(/memos・/memos/xxx)
const API = /\/memos(\/|$)/;

const reopened = (page: Page) =>
  page.getByText("前に保存できないまま閉じた日記を開きました");

test("電波が無い所で書いて閉じても、次に開いたら続きから始まって保存される", async ({
  page,
  context,
}) => {
  const title = `地下鉄 ${Date.now()}`;
  await page.goto("/");
  await createMemo(page, title, "## 駅で書いた");
  await context.setOffline(true);
  await page.keyboard.press("Enter");
  await page.keyboard.type("1. 地下鉄で書いた");
  await expect(page.getByText("保存できていません")).toBeVisible();
  await page.close();

  await context.setOffline(false);
  const next = await context.newPage();
  await next.goto("/");
  await expect(reopened(next)).toBeVisible();
  await expect(next.getByPlaceholder("タイトル")).toHaveValue(title);
  await expect(next.getByText("更新しました")).toBeVisible();

  // 保存できたので、もう一度開いても出ない
  await next.reload();
  await expect(next.getByPlaceholder("タイトル")).toHaveValue("");
  await expect(reopened(next)).toBeHidden();
  await openList(next);
  await next.getByRole("button", { name: title, exact: true }).click();
  // 見出しやリストも、書いたときの形のまま
  const body = next.locator(".ProseMirror");
  await expect(body.locator("h2")).toHaveText("駅で書いた");
  await expect(body.locator("ol li")).toHaveText("地下鉄で書いた");
});

test("新しい日記の返事だけ届かなくて送り直しても、同じ日記は2つにならない", async ({
  page,
}) => {
  const title = `返事 ${Date.now()}`;
  await page.goto("/");
  // サーバには届くのに、返事だけが届かない
  await page.route(API, async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fetch();
    await route.abort("connectionreset");
  });
  await page.getByPlaceholder("タイトル").fill(title);
  await page.locator(".ProseMirror").click();
  await page.keyboard.type("## 見出しのある日記");
  await expect(page.getByText("保存できていません")).toBeVisible();

  await page.unroute(API);
  await expect(page.getByText("更新しました")).toBeVisible({ timeout: 25_000 });
  await openList(page);
  await expect(
    page.getByRole("button", { name: title, exact: true }),
  ).toHaveCount(1);
});

test("書いてすぐ閉じても、保存が届いていれば、次に開いたとき何も言わない", async ({
  page,
  context,
}) => {
  const title = `すぐ閉じる ${Date.now()}`;
  await page.goto("/");
  await page.getByPlaceholder("タイトル").fill(title);
  await page.locator(".ProseMirror").click();
  await page.keyboard.type("## 閉じる間際に書いた");
  // 閉じるときに保存を送って、返事を待たずに終わる
  await page.close();

  const next = await context.newPage();
  await next.goto("/");
  await openList(next);
  await expect(
    next.getByRole("button", { name: title, exact: true }),
  ).toHaveCount(1);
  await expect(reopened(next)).toBeHidden();
});
