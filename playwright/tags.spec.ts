import { test, expect } from "@playwright/test";
import { createMemo, openList, pressNew } from "./helpers";

test("日記に付いたタグはタイトルの下に、作ったタグは全部、一覧の上に並ぶ", async ({
  page,
}) => {
  // タグを作って付ける画面は、まだ無い(35-7で作る)。
  // サーバが返すタグの一覧を、ここで決める。旅だけが、あとで書く日記に付いている
  let memoId = "";
  await page.route("**/tags", (route) =>
    route.fulfill({
      json: [
        { id: "t1", name: "旅", color: null, theme: null, memoIds: [memoId] },
        { id: "t2", name: "仕事", color: null, theme: null, memoIds: [] },
      ],
    }),
  );
  await page.goto("/");

  // 日記を書いて、保存されたidを控える
  const saved = page.waitForResponse(
    (res) => res.url().endsWith("/memos") && res.request().method() === "POST",
  );
  await createMemo(page, "京都", "鴨川を歩いた");
  memoId = ((await (await saved).json()) as { id: string }).id;

  // タグは開いたときに読むので、開き直す
  await page.reload();
  await openList(page);
  const drawer = page.getByRole("dialog", { name: "メモ一覧" });

  // 引き出しの上には、作ったタグが全部並ぶ
  await expect(
    drawer.getByRole("list", { name: "タグ" }).getByRole("listitem"),
  ).toHaveText(["旅", "仕事"]);

  // 一覧から開くと、その日記に付いている旅だけが、タイトルの下に出る
  await drawer.getByRole("button", { name: "京都", exact: true }).click();
  const tags = page.getByRole("list", { name: "タグ" });
  await expect(tags.getByRole("listitem")).toHaveText(["旅"]);

  // 白紙のページには、まだ何も付いていない
  await pressNew(page);
  await expect(tags).toHaveCount(0);
});
