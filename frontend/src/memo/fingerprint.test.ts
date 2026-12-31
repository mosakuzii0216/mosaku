import { describe, it, expect } from "vitest";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { fingerprint } from "./fingerprint";

const text = (value: string, marks?: { type: string }[]) => ({
  type: "text",
  text: value,
  ...(marks && { marks }),
});
const doc = (...content: unknown[]) => ({
  title: "日記",
  content: { type: "doc", content },
});

describe("fingerprint", () => {
  it("DBに入れてキーの並びが変わっても、同じ中身なら同じ", () => {
    const sent = doc({
      type: "heading",
      attrs: { level: 2, textAlign: null },
      content: [text("見出し", [{ type: "bold" }])],
    });
    const stored = {
      content: {
        content: [
          {
            attrs: { textAlign: null, level: 2 },
            content: [
              { marks: [{ type: "bold" }], text: "見出し", type: "text" },
            ],
            type: "heading",
          },
        ],
        type: "doc",
      },
      title: "日記",
    };

    expect(fingerprint(stored)).toBe(fingerprint(sent));
  });

  // エディタが返す中身には、文字に変えられない特別なオブジェクト(attrs)が混ざる
  it("エディタで書いた見出し・リスト・リンクでも、DBに入れたあとと同じ", () => {
    const editor = new Editor({
      extensions: [StarterKit],
      content:
        '<h2>見出し</h2><ol start="3"><li>3つめ</li></ol><p><a href="https://example.com">リンク</a></p>',
    });
    const sent = { title: "日記", content: editor.getJSON() };
    const stored = JSON.parse(JSON.stringify(sent)) as typeof sent;

    expect(fingerprint(sent)).toBe(fingerprint(stored));
  });

  it.each([
    ["1字", doc(text("今日は晴れ。"))],
    ["タイトル", { ...doc(text("今日は晴れ")), title: "べつの日記" }],
    ["太字", doc(text("今日は晴れ", [{ type: "bold" }]))],
    ["書いた量", doc(text("今日は晴れ"), text("明日も晴れ"))],
  ])("%sが違えば、違う", (_name, other) => {
    expect(fingerprint(other)).not.toBe(fingerprint(doc(text("今日は晴れ"))));
  });

  it("段落の順番が違えば、違う", () => {
    const [a, b] = [text("朝"), text("夜")];

    expect(fingerprint(doc(a, b))).not.toBe(fingerprint(doc(b, a)));
  });

  it("長い日記でも短い", () => {
    const long = doc(text("あ".repeat(100_000)));

    expect(fingerprint(long).length).toBeLessThan(20);
  });
});
