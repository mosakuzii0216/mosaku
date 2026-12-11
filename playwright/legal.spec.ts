import { test, expect } from "@playwright/test";

test("利用規約からプライバシーポリシーへ進んで、アプリへ戻れる", async ({
  page,
}) => {
  await page.goto("/terms.html");
  await expect(
    page.getByRole("heading", { name: "利用規約", exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: "プライバシーポリシー" }).click();
  await expect(
    page.getByRole("heading", { name: "プライバシーポリシー", exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: "アプリへ戻る" }).click();
  await expect(page.getByPlaceholder("タイトル")).toBeVisible();
});
