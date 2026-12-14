// テーマのGIFを撮る。PRで、PCとスマホの動きを見るための道具
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const id = process.argv[2];
const out = process.argv[3] ?? "preview";
const root = fileURLToPath(new URL("..", import.meta.url));

// idを打ち間違えると、霧の森で撮られて気づけない。撮る前に止める
if (!id || !existsSync(`${root}src/themes/${id}/index.ts`)) {
  console.error("使い方: node scripts/theme-preview.mjs <テーマのid>");
  process.exit(1);
}

// 0.5秒ずつ36コマ進めて、0.1秒ずつ見せる。18秒の動きが5倍速になる
const FRAMES = 36;
const STEP = 500;
const DELAY = 100;

const SCREENS = [
  { name: "pc", viewport: { width: 1280, height: 720 } },
  {
    name: "sp",
    viewport: { width: 390, height: 780 },
    isMobile: true,
    hasTouch: true,
  },
];

// 今日書いたことにする日記。本文が背景の上で読めるかも、ここで見る
const paragraph = (text) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const doc = {
  type: "doc",
  content: [
    paragraph("今日は、いつもより早く目が覚めた。"),
    paragraph("窓の外がうっすら明るくて、しばらく天井を見ていた。"),
    paragraph("書いているうちに、少しずつ気持ちの形が見えてくる。"),
  ],
};
const now = new Date().toISOString();
const memo = {
  id: "preview",
  title: "今日のこと",
  content: doc,
  createdAt: now,
  updatedAt: now,
  trashedAt: null,
  pinnedAt: null,
  contentText: "今日は、いつもより早く目が覚めた。",
};

// backendもDBも立てない。画面が開くときに呼ぶものだけ、偽物で答える。ほかは404
const API = {
  "/api/me": { hasPasskey: false, hasGoogle: true, isPremium: false },
  "/api/memos": [memo],
  "/api/memos/trash": [],
};

async function shoot(browser, url, { name, ...options }) {
  const context = await browser.newContext(options);
  await context.addInitScript(
    (value) => localStorage.setItem("mosaku-theme", value),
    id,
  );
  const page = await context.newPage();
  await page.route("**/api/**", (route) => {
    const body = API[new URL(route.request().url()).pathname];
    return route.fulfill(body ? { json: body } : { status: 404 });
  });
  await page.goto(url);

  // THEME_LISTに足し忘れても、霧の森で開く。撮る前に、開いたテーマを確かめる
  const applied = await page.locator("html").getAttribute("data-theme");
  if (applied !== id) throw new Error(`${id}にならず、${applied}で開きました`);

  // 一覧から今日の日記を開く。開くと、日付の下に一言が出る
  await page.getByRole("button", { name: "一覧", exact: true }).click();
  await page.getByRole("button", { name: memo.title, exact: true }).click();
  await page.locator(".ProseMirror").getByText("早く目が覚めた").waitFor();
  await page.evaluate(() => document.fonts.ready);

  // 動きを止めて、0.5秒ずつ進めながら撮る
  const frames = [];
  for (let i = 0; i < FRAMES; i++) {
    await page.evaluate((time) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = time;
      }
    }, i * STEP);
    frames.push(await page.screenshot());
  }

  // delayは、コマの数だけ並べて渡す。数1つだと、1コマ目にしか付かない
  await sharp(frames, { join: { animated: true } })
    .gif({ delay: frames.map(() => DELAY), interFrameMaxError: 6 })
    .toFile(`${out}/${id}-${name}.gif`);
  console.log(`${out}/${id}-${name}.gif`);
}

mkdirSync(out, { recursive: true });
// VITE_API_BASEを付け忘れると、手元のbackendにつながって匿名ユーザが増える
process.env.VITE_API_BASE = "/api";
const server = await createServer({ root, logLevel: "error" });
await server.listen();
const browser = await chromium.launch();
try {
  for (const screen of SCREENS) {
    await shoot(browser, server.resolvedUrls.local[0], screen);
  }
} finally {
  await browser.close();
  await server.close();
}
