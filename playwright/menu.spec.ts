import { test, expect } from "@playwright/test";

test("窓の背が低くても、設定の一番下まで見られる", async ({ page }) => {
  // 設定の中身より低い窓にする
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/");
  await page.getByRole("button", { name: "設定" }).click();

  // 一番下にある目安箱の「送る」スクロールして、全部が窓に入るか見る
  const send = page.getByRole("button", { name: "送る" });
  await send.scrollIntoViewIfNeeded();
  await expect(send).toBeInViewport({ ratio: 1 });
});

test("テーマの窓は2つずつ並べて、1つ余ったら、最後の窓を横いっぱいに広げる", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "設定" }).click();

  // 前からある8つと、ブランドごとに、窓の集まりが分かれている
  const groups = page.locator(".theme-switch");
  await expect(groups.first()).toBeVisible();
  for (const group of await groups.all()) {
    const row = (await group.boundingBox())!;
    const widths = await group
      .getByRole("button")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    const last = widths.pop()!;

    // 最後の窓のほかは、2つずつ並ぶ幅
    for (const width of widths) expect(width).toBeLessThan(row.width / 2);
    // 最後の窓は、1つ余ったら横いっぱい。余らなければ、ほかと同じ幅
    if (widths.length % 2 === 0) expect(last).toBeCloseTo(row.width, 0);
    else expect(last).toBeCloseTo(widths[0], 0);
  }
});
