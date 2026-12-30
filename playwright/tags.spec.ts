import { test, expect, type Page } from "@playwright/test";
import { createMemo, openList, pressNew } from "./helpers";

// タイトルの下の「＋」を押して、名前を打って付ける
async function attachByName(page: Page, name: string) {
  const input = page.getByRole("textbox", { name: "新しいタグの名前" });
  // 窓が閉じていれば、「＋」を押して開く
  if (!(await input.isVisible())) {
    const add = page.getByRole("button", { name: "タグを付ける" });
    await expect(add).toBeVisible();
    await add.click();
  }
  await input.fill(name);
  await input.press("Enter");
  // 付け終わると、欄が空に戻る
  await expect(input).toHaveValue("");
}

test("「＋」から名前を打って付けると、タイトルの下と一覧の上に並ぶ。開き直しても残る", async ({
  page,
}) => {
  await page.goto("/");
  // 白紙のページには、まだ付ける先が無いので「＋」は出ない
  await expect(page.getByRole("button", { name: "タグを付ける" })).toHaveCount(
    0,
  );

  await createMemo(page, "京都", "鴨川を歩いた");
  await attachByName(page, "旅");
  await attachByName(page, "散歩");
  const tags = page.getByRole("list", { name: "タグ" });
  await expect(tags.getByRole("listitem")).toHaveText(["旅", "散歩"]);

  // サーバに付いているので、開き直しても残る
  await page.reload();
  await openList(page);
  const drawer = page.getByRole("dialog", { name: "メモ一覧" });
  await expect(
    drawer.getByRole("list", { name: "タグ" }).getByRole("listitem"),
  ).toHaveText(["旅", "散歩"]);
  await drawer.getByRole("button", { name: "京都", exact: true }).click();
  await expect(tags.getByRole("listitem")).toHaveText(["旅", "散歩"]);
});

test("別の日記に同じ名前を打つと、作らずに今あるタグを付ける", async ({
  page,
}) => {
  await page.goto("/");
  await createMemo(page, "京都", "鴨川を歩いた");
  await attachByName(page, "旅");
  await attachByName(page, "散歩");

  await pressNew(page);
  await createMemo(page, "大阪", "道頓堀で食べた");
  // 前後に空白があっても、同じ名前として探す
  await attachByName(page, " 旅 ");

  // タイトルの下には、この日記に付いている旅だけ
  const tags = page.getByRole("list", { name: "タグ" });
  await expect(tags.getByRole("listitem")).toHaveText(["旅"]);
  // 一覧の上は、作ったタグ全部。旅は1つのまま
  await openList(page);
  const drawer = page.getByRole("dialog", { name: "メモ一覧" });
  await expect(
    drawer.getByRole("list", { name: "タグ" }).getByRole("listitem"),
  ).toHaveText(["旅", "散歩"]);
});

test("窓に並んだタグを押すと外れて、もう一度押すと付く。Escでも外を押しても閉じる", async ({
  page,
}) => {
  await page.goto("/");
  await createMemo(page, "京都", "鴨川を歩いた");
  await attachByName(page, "旅");
  await attachByName(page, "散歩");
  const tags = page.getByRole("list", { name: "タグ" });
  const walk = page.getByRole("button", { name: "散歩", exact: true });

  // 付いている散歩を押すと外れる
  await expect(walk).toHaveAttribute("aria-pressed", "true");
  await walk.click();
  await expect(tags.getByRole("listitem")).toHaveText(["旅"]);
  await expect(walk).toHaveAttribute("aria-pressed", "false");

  // Escで閉じる
  await page.keyboard.press("Escape");
  const input = page.getByRole("textbox", { name: "新しいタグの名前" });
  await expect(input).toHaveCount(0);

  // 外したのもサーバに残っている。散歩は消えずに、一覧の上に並んだまま
  await page.reload();
  await openList(page);
  const drawer = page.getByRole("dialog", { name: "メモ一覧" });
  await expect(
    drawer.getByRole("list", { name: "タグ" }).getByRole("listitem"),
  ).toHaveText(["旅", "散歩"]);
  await drawer.getByRole("button", { name: "京都", exact: true }).click();
  await expect(tags.getByRole("listitem")).toHaveText(["旅"]);

  // もう一度押すと付く
  await page.getByRole("button", { name: "タグを付ける" }).click();
  await walk.click();
  await expect(tags.getByRole("listitem")).toHaveText(["旅", "散歩"]);

  // 窓の外(タイトル)を押すと閉じる
  await page.getByPlaceholder("タイトル").click();
  await expect(input).toHaveCount(0);
});
