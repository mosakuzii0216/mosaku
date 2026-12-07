import { describe, it, expect } from "vitest";
import html from "../index.html?raw";
import terms from "../public/terms.html?raw";
import privacy from "../public/privacy.html?raw";
import manifestText from "../public/manifest.webmanifest?raw";

// publicのPNGを、base64の文字で読む(無いファイルは入っていない)
const pngs = import.meta.glob<string>("../public/*.png", {
  query: "?inline",
  import: "default",
  eager: true,
});

// PNGの幅x高さ。ファイルの17〜24バイト目(IHDR)に書いてある
const pngSize = (href: string) => {
  const dataUrl = pngs[`../public${href}`];
  if (!dataUrl) return `${href}が無い`;
  const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) =>
    c.charCodeAt(0),
  );
  const view = new DataView(bytes.buffer);
  return `${view.getUint32(16)}x${view.getUint32(20)}`;
};

// ページの<link>を、属性の表にして読む
// (DOMParserに渡すと、テストの中でGoogleのフォントを読みに行ってしまう)
const links = (rel: string, page = html) =>
  (page.match(/<link\b[^>]*>/g) ?? [])
    .map((tag) =>
      Object.fromEntries(
        [...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]),
      ),
    )
    .filter((attrs) => attrs.rel === rel)
    .map((attrs) => ({ href: attrs.href, sizes: attrs.sizes ?? null }));
const manifest = JSON.parse(manifestText) as {
  icons: { src: string; sizes: string; purpose?: string }[];
};

describe("アイコン", () => {
  // 絵を変えたらファイル名も変える。同じ名前のままだと、ブラウザが前の絵を使い続けるから
  it("タブのアイコンは、16px用に描き直した32pxと16pxのPNG", () => {
    expect(links("icon")).toEqual([
      { href: "/favicon-32-2.png", sizes: "32x32" },
      { href: "/favicon-16-2.png", sizes: "16x16" },
    ]);
  });

  it("規約とプライバシーのページも、同じタブのアイコンを読む", () => {
    expect(links("icon", terms)).toEqual(links("icon"));
    expect(links("icon", privacy)).toEqual(links("icon"));
  });

  it("ホーム画面に置くアイコンは、180pxのPNG", () => {
    expect(links("apple-touch-icon")).toEqual([
      { href: "/apple-touch-icon.png", sizes: null },
    ]);
    expect(pngSize("/apple-touch-icon.png")).toBe("180x180");
  });

  it("Android用は、丸く切られても入口が欠けない専用の絵", () => {
    const maskable = manifest.icons.filter((i) => i.purpose === "maskable");
    expect(maskable.map((i) => i.src)).toEqual(["/icon-maskable-512.png"]);
  });

  // パスの打ち間違いや、大きさ違いのファイルを置いたときに赤になる
  it("書いてある大きさのPNGが、publicにある", () => {
    const declared = [
      ...links("icon"),
      ...manifest.icons.map((i) => ({ href: i.src, sizes: i.sizes })),
    ];
    for (const { href, sizes } of declared) {
      expect(pngSize(href), href).toBe(sizes);
    }
  });
});
