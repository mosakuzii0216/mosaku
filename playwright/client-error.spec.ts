import { test, expect } from "@playwright/test";

test("画面でエラーが起きたら、日記の中身は伏せて、サーバに知らせる", async ({
  page,
}) => {
  await page.goto("/");
  const waiting = page.waitForResponse(/\/client-errors$/);
  await page.evaluate(() =>
    setTimeout(() => {
      throw new Error('読めない日記: "今日はつらかった"');
    }),
  );

  const response = await waiting;
  expect(response.status()).toBe(204);
  const { message } = response.request().postDataJSON() as { message: string };
  expect(message).toContain("Error:");
  expect(message).not.toContain("つらかった");
});
