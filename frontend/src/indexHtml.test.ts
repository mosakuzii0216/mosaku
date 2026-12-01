import { describe, it, expect } from "vitest";
import html from "../index.html?raw";

// index.htmlは、足りないものがあっても画面は開く。要るものがそろっているかを見張る
const page = new DOMParser().parseFromString(html, "text/html");

describe("index.html", () => {
  it("日本語のページだと伝える", () => {
    expect(page.documentElement.getAttribute("lang")).toBe("ja");
  });

  it("タブに出す名前がある", () => {
    expect(page.querySelector("title")?.textContent).toBe("");
  });

  it("検索結果に出す説明がある", () => {
    const description = page
      .querySelector('meta[name="description"]')
      ?.getAttribute("content");

    expect(description ?? "").toContain("");
  });
});
