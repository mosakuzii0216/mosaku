import { test, expect, type Page } from "@playwright/test";
import { createMemo, pressNew } from "./helpers";

// 日記を読み書きするAPI(/memos・/memos/xxx)
const API = /\/memos(\/|$)/;

// 日記を1つ書いて白紙に移ってから、電波が無い所で書く。押すのは「前の日記」
async function writeOffline(page: Page) {
  await page.goto("/");
  await createMemo(page, "1つめ", "つながっているときの日記");
  await pressNew(page);
  await page.route(API, (route) => route.abort("internetdisconnected"));
  await page.keyboard.type("電波が無い所で書いた");
}

test("電波が無いときに別の日記へ移ろうとすると聞く。やめれば、書いた分は残って、あとで保存される", async ({
  page,
}) => {
  await writeOffline(page);
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "前の日記" }).click();

  await expect(page.getByText("保存できていません")).toBeVisible();
  await expect(page.locator(".ProseMirror")).toHaveText("電波が無い所で書いた");

  // 電波が戻れば、何もしなくても10秒以内に保存される
  await page.unroute(API);
  await expect(page.getByText("保存しました")).toBeVisible({ timeout: 15_000 });
});

test("電波が無くても、移ると答えれば移れる", async ({ page }) => {
  await writeOffline(page);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    return dialog.accept();
  });
  await page.getByRole("button", { name: "前の日記" }).click();

  await expect(page.getByPlaceholder("タイトル")).toHaveValue("1つめ");
  // 黙って移らない。聞くのは1回だけ
  expect(asked).toHaveLength(1);
});
