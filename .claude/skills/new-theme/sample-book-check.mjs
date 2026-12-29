// 見本帳を出す前に確かめる。型の書き忘れ・字の読みやすさ・動くものの数を見て、スマホとPCの絵を撮る
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("使い方: node sample-book-check.mjs <見本帳のhtml>");
  process.exit(1);
}

const CARDS = 3; // 見比べる案の数
// guide.mdの「出す前に」と同じ数字
const CONTRAST = 4.5;
const MOVING = 50;
// 0.5秒ずつ18秒ぶん見る。寄せる波のような、一瞬だけ明るい所も拾う
const FRAMES = 36;
const STEP = 500;

const html = readFileSync(file, "utf8");
const problems = [];

html.split("\n").forEach((line, i) => {
  if (/【|】|例：ここ/.test(line)) {
    problems.push(`${i + 1}行目が型のまま: ${line.trim().slice(0, 40)}`);
  }
});

// 色の明るさと、2色の差(WCAG)
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

// 案ごとに、色・字の並ぶ所・動くものの数を読む(ブラウザの中で動く)
function readScreens(all) {
  const targets = document
    .getAnimations()
    .map((animation) => animation.effect.target);
  return all.map((pv) => {
    const rgb = (name) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${name})`;
      pv.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number);
    };
    const box = pv.getBoundingClientRect();
    const col = pv.querySelector(".col").getBoundingClientRect();
    return {
      text: rgb("--text"),
      accent: rgb("--accent"),
      bg: rgb("--bg"),
      // 字は、送れば画面の上から下まで通る。縦はぜんぶ見る
      area: {
        left: Math.round(col.left),
        top: Math.round(box.top + window.scrollY),
        width: Math.round(col.width),
        height: Math.round(box.height),
      },
      letter: parseFloat(getComputedStyle(pv.querySelector(".body")).fontSize),
      moving: new Set(targets.filter((target) => pv.contains(target))).size,
    };
  });
}

async function check(browser, view) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  page.on("pageerror", (error) => problems.push(`JSの失敗: ${error.message}`));
  await page.setContent(`<!doctype html>${html}`);
  await page.locator(`#view-${view}`).click();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(dirname(file), `${view}.png`),
    fullPage: true,
  });

  const screens = await page.locator(".pv").evaluateAll(readScreens);
  const onLight = screens.map(() => Infinity);

  // 字を隠して、奥の絵だけを、時刻を進めながら撮る
  await page.addStyleTag({ content: ".ui { visibility: hidden }" });
  for (let i = 0; i < FRAMES; i++) {
    await page.evaluate((time) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = time;
      }
    }, i * STEP);
    const shot = await page.screenshot({ fullPage: true });
    const { data, info } = await sharp(shot)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (const [n, { area, letter, text }] of screens.entries()) {
      // 1文字の大きさにならして、字といちばん近い色を探す。小さい粒が1つ通っただけでは落とさない
      const blocks = await sharp(data, { raw: info })
        .extract(area)
        .resize({ width: Math.round(area.width / letter), kernel: "cubic" })
        .raw()
        .toBuffer();
      for (let p = 0; p < blocks.length; p += 3) {
        const value = contrast([...blocks.subarray(p, p + 3)], text);
        onLight[n] = Math.min(onLight[n], value);
      }
    }
  }
  await page.close();
  return screens.map((screen, n) => ({ ...screen, onLight: onLight[n] }));
}

const browser = await chromium.launch();
const views = { phone: "スマホ", pc: "PC" };
const results = await Promise.all(
  Object.keys(views).map((view) => check(browser, view)),
);
await browser.close();

for (const [v, label] of Object.values(views).entries()) {
  if (results[v].length < CARDS) {
    problems.push(`案が${results[v].length}つ(${CARDS}つ要る)`);
  }
  results[v].forEach(({ text, accent, bg, onLight, moving }, n) => {
    const name = `案${n + 1}(${label})`;
    const values = [
      ["字", contrast(text, bg)],
      ["差し色", contrast(accent, bg)],
      ["光の上の字", onLight],
    ];
    for (const [what, value] of values) {
      if (value < CONTRAST) {
        problems.push(
          `${name}の${what}が${value.toFixed(1)}(${CONTRAST}以上にする)`,
        );
      }
    }
    if (moving > MOVING) {
      problems.push(`${name}の動くものが${moving}個(${MOVING}個まで)`);
    }
    const numbers = values.map(([what, value]) => `${what}${value.toFixed(1)}`);
    console.log(`${name} ${numbers.join("・")}・動くもの${moving}個`);
  });
}

console.log(`絵: ${join(dirname(file), "phone.png")} と pc.png`);
if (problems.length > 0) {
  console.error(`\n直すところ\n- ${[...new Set(problems)].join("\n- ")}`);
  process.exit(1);
}
console.log("直すところは無し");
