import { describe, it, expect } from "vitest";
import app from "../App.tsx?raw";
import main from "../main.tsx?raw";
import { THEMES } from "../theme";

// textのうち、wordsのどれかを書いている行
const linesWith = (text: string, words: string[]) =>
  text.split("\n").filter((line) => words.some((word) => line.includes(word)));

// テーマを足すときに触るのは、テーマのフォルダとthemes/index.tsだけ。
// App.tsxとmain.tsxは、どんなテーマがあるかを知らなくていい
describe.each(THEMES)("%s", (id) => {
  it("App.tsxとmain.tsxに、このテーマの名前が出てこない", () => {
    expect(linesWith(app, [`themes/${id}`, `"${id}"`])).toEqual([]);
    expect(linesWith(main, [`themes/${id}`])).toEqual([]);
  });
});
