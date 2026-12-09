import { describe, it, expect } from "vitest";
import readme from "./README.md?raw";

// テーマを足すときに触る場所と、守ること。手順書には、これが全部書いてある。
// テーマの作りを変えたら、ここと手順書を一緒に直す
const MUSTS = [
  "themes/<id>/<id>.css",
  ':root[data-theme="<id>"]',
  "body::before",
  '.theme-switch [data-theme="<id>"]',
  "prefers-reduced-motion: no-preference",
  'aria-hidden="true"',
  "themes/<id>/index.ts",
  "as const",
  "THEME_LIST",
  "index.html",
];

describe("テーマの手順書(themes/README.md)", () => {
  it.each(MUSTS)("%s のことが書いてある", (must) => {
    expect(readme).toContain(must);
  });
});
