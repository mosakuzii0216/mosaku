import { describe, it, expect } from "vitest";
import indexCss from "../index.css?raw";
import appCss from "../App.css?raw";
import { THEME_LIST } from ".";

// テーマのフォルダにあるCSS。{ "./misaki/misaki.css": 中身 } の形
const themeCss = import.meta.glob<string>("./*/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

// index.tsがあるフォルダの名前。"./misaki/index.ts" なら "misaki"
const folders = Object.keys(import.meta.glob("./*/index.ts")).map(
  (path) => path.split("/")[1],
);

// cssのうち、wordを書いている行
const linesWith = (css: string, word: string) =>
  css.split("\n").filter((line) => line.includes(word));

describe("テーマのフォルダ", () => {
  it("フォルダを作ったテーマは、どれもTHEME_LISTに入っている", () => {
    const ids = THEME_LIST.map((theme) => theme.id);

    expect([...ids].sort()).toEqual([...folders].sort());
  });

  it("index.cssとApp.cssには、テーマごとの見た目を書かない", () => {
    expect(linesWith(indexCss, "[data-theme=")).toEqual([]);
    expect(linesWith(appCss, "[data-theme=")).toEqual([]);
  });
});

describe.each(THEME_LIST)("$labelのCSS", ({ id }) => {
  const css = themeCss[`./${id}/${id}.css`] ?? "";
  const theme = `[data-theme="${id}"]`;

  it("色・本文の奥の絵・テーマの窓を書く", () => {
    expect(css).toContain(`:root${theme} {`);
    expect(css).toContain(`:root${theme} body::before {`);
    expect(css).toContain(`.theme-switch ${theme} {`);
  });
});
