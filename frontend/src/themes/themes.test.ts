import { describe, it, expect } from "vitest";
import indexCss from "../index.css?raw";
import appCss from "../App.css?raw";

// テーマのフォルダにあるCSS。{ "./misaki/misaki.css": 中身 } の形
const themeCss = import.meta.glob<string>("./*/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

// フォルダにまとめたテーマと、そのテーマだけが使う名前。まとめるたびに足していく
const MOVED = [
  { id: "misaki", names: [".cape", ".beam", ".lamp", "--lamp-x"] },
  {
    id: "mori",
    names: [".mote", ".ray", "mori-mist", "@keyframes rise", "brightten"],
  },
  {
    id: "yoru",
    names: [".star", ".shooting-star", "twinkle", "@keyframes shoot"],
  },
  { id: "asa", names: [] },
  { id: "hiru", names: [] },
];

// cssのうち、wordsのどれかを書いている行
const linesWith = (css: string, words: string[]) =>
  css.split("\n").filter((line) => words.some((word) => line.includes(word)));

describe.each(MOVED)("$id のフォルダ", ({ id, names }) => {
  const css = themeCss[`./${id}/${id}.css`] ?? "";
  const theme = `[data-theme="${id}"]`;

  it("色・空・テーマの窓と、そのテーマだけが使う名前を、フォルダのCSSに書く", () => {
    expect(css).toContain(`:root${theme} {`);
    expect(css).toContain(`:root${theme} body::before {`);
    expect(css).toContain(`.theme-switch ${theme} {`);
    for (const name of names) expect(css).toContain(name);
  });

  it("index.cssとApp.cssには、もう書かない", () => {
    expect(linesWith(indexCss, [theme, ...names])).toEqual([]);
    expect(linesWith(appCss, [theme, ...names])).toEqual([]);
  });
});
