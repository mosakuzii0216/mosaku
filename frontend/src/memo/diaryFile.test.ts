import { describe, it, expect } from "vitest";
import type { Tag } from "../tag/tagApi";
import { diaryHtml } from "./diaryFile";
import type { Memo } from "./types";

const paragraph = (text: string, ...marks: string[]) => ({
  type: "paragraph",
  content: [{ type: "text", text, marks: marks.map((type) => ({ type })) }],
});

const memoOf = (memo: Partial<Memo>) =>
  ({
    id: "a",
    title: "",
    content: { type: "doc", content: [paragraph("本文")] },
    createdAt: "2026-12-30T03:00:00Z",
    contentText: "本文",
    ...memo,
  }) as Memo;

const tagOf = (name: string, memoIds: string[]) => ({ name, memoIds }) as Tag;

// できたHTMLを、ブラウザで開いたつもりで読む
const read = (memos: Memo[], tags: Tag[] = []) =>
  new DOMParser().parseFromString(diaryHtml(memos, tags), "text/html");

describe("diaryHtml", () => {
  it("書いた日が古い順に、全部並べる", () => {
    const page = read([
      memoOf({ title: "きのう", createdAt: "2026-12-29T03:00:00Z" }),
      memoOf({ title: "きょう", createdAt: "2026-12-30T03:00:00Z" }),
      memoOf({ title: "去年", createdAt: "2025-12-30T03:00:00Z" }),
    ]);

    const titles = [...page.querySelectorAll("h1")].map((h) => h.textContent);
    expect(titles).toEqual(["去年", "きのう", "きょう"]);
    expect(page.querySelector("time")?.textContent).toContain("2025年12月30日");
  });

  it("見出しや太字も残す", () => {
    const heading = {
      ...paragraph("朝"),
      type: "heading",
      attrs: { level: 2 },
    };
    const content = [heading, paragraph("晴れ", "bold")];
    const page = read([memoOf({ content: { type: "doc", content } })]);

    expect(page.querySelector("h2")?.textContent).toBe("朝");
    expect(page.querySelector("strong")?.textContent).toBe("晴れ");
  });

  it("タイトルや本文やタグに<や&があっても、そのままの文字で出す", () => {
    const text = '<img src=x onerror="alert(1)"> & <b>太字</b>';
    const content = { type: "doc", content: [paragraph(text)] };
    const page = read([memoOf({ title: text, content })], [tagOf(text, ["a"])]);

    expect(page.querySelector("img, b")).toBeNull();
    expect(page.querySelector("h1")?.textContent).toBe(text);
    expect(page.querySelector("article p:last-child")?.textContent).toBe(text);
    expect(page.querySelector(".tags")?.textContent).toContain(text);
  });

  it("その日記に付いているタグだけを添える", () => {
    const tags = [
      tagOf("家族", ["a"]),
      tagOf("仕事", ["b"]),
      tagOf("旅", ["a"]),
    ];
    const page = read([memoOf({ id: "a" })], tags);

    expect(page.querySelector(".tags")?.textContent).toBe("#家族 #旅");
  });

  it("タイトルやタグが無ければ、その行は出さない", () => {
    const page = read([memoOf({ title: "" })]);

    expect(page.querySelector("h1, .tags")).toBeNull();
  });

  it("形を読めない日記があっても止まらずに、文だけを残す", () => {
    const broken = memoOf({
      content: { type: "doc", content: [{ type: "知らない形" }] },
      contentText: "1行目\n<2行目>",
    });
    const page = read([broken, memoOf({ title: "次の日記" })]);

    expect(page.body.textContent).toContain("1行目\n<2行目>");
    expect(page.querySelector("h1")?.textContent).toBe("次の日記");
  });
});
