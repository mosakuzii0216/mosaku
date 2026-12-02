import { describe, it, expect } from "vitest";
import html from "../index.html?raw";

describe("index.html", () => {
  it("日本語のページだと伝える", () => {
    expect(html).toContain('<html lang="ja">');
  });
});
