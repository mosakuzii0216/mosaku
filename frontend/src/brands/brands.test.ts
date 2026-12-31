import { describe, it, expect, beforeEach } from "vitest";
import html from "../../index.html?raw";
import { applyTheme } from "../theme";
import { THEME_LIST } from "../themes";
import { BRANDS } from ".";

const sheets = import.meta.glob<string>("./*/*/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

// "./anokoro/yoake/index.ts" なら "anokoro-yoake"
const folders = Object.keys(import.meta.glob("./*/*/index.ts")).map((path) =>
  path.split("/").slice(1, 3).join("-"),
);
const themes = BRANDS.flatMap(({ font, themes }) =>
  themes.map((theme) => ({ ...theme, font })),
);

// 明るさの差。1(同じ)〜21(白と黒)
const luminance = (color: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(color.slice(at, at + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (one: string, other: string) => {
  const [dark, light] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  );
  return (light + 0.05) / (dark + 0.05);
};

describe("ブランドのフォルダ", () => {
  it("フォルダの名前が、テーマのid(<ブランド>-<テーマ>)になっている", () => {
    expect(themes.map(({ id }) => id).sort()).toEqual([...folders].sort());
  });

  it("設定に並ぶ名前が、前からあるテーマとも重ならない", () => {
    const labels = [...THEME_LIST, ...themes].map(({ label }) => label);

    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe.each(themes)("$label", ({ id, color, font }) => {
  const [brand, name] = id.split("-");
  const sheet = sheets[`./${brand}/${name}/${name}.css`] ?? "";
  const tokens = sheet.split(`:root[data-theme="${id}"] {`)[1]?.split("}")[0];
  const token = (word: string) =>
    tokens?.match(new RegExp(`--${word}: (#[0-9a-f]{6});`))?.[1] ?? "";

  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '<meta name="theme-color" content="">';
  });

  it("設定に並ぶ窓を書く", () => {
    expect(sheet).toContain(`.theme-switch [data-theme="${id}"] {`);
  });

  it("上の帯の色は、地の色(--bg)と同じ", () => {
    expect(color).toBe(token("bg"));
  });

  it.each(["text", "text-h", "accent"])("--%sが、地の上で読める", (word) => {
    expect(contrast(token(word), token("bg"))).toBeGreaterThanOrEqual(4.5);
  });

  // 先読みとapplyThemeの両方が読むので、2回読み込んでいないかを見る
  it("次に開いたときも、ブランドの字を1回だけ読み込む", () => {
    applyTheme(id);
    document.head.innerHTML = '<meta name="theme-color" content="">';

    const preload = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
    new Function(preload)();
    applyTheme(id);

    const links = [...document.querySelectorAll("link")];
    expect(links.map((link) => link.getAttribute("href"))).toEqual([font]);
  });
});
