import { distance, hash, noise } from "../../math";
import type { Screen } from "../screen";
import { HOUSE, SIGN, repaint } from "../sprites";

export const PALETTE = ["#0b1716", "#1f4a48", "#5f9c7d", "#f2e6bd"];

// 旅人。歩いているあいだは足を交互に出して、休むと座る
const HAT = [
  "...333....",
  "..33333...",
  ".3333333..",
  "...222....",
  "...2222...",
];
const BODY = [
  ".22333....",
  "2223333..3",
  "222333333.",
  ".22333...3",
  "..33333..3",
  "..33333..3",
];
const WALK = [
  [...HAT, ...BODY, "...3.3...3", "..33.33..3"],
  [...HAT, ...BODY, "...333...3", "....33...3"],
];
const REST = [...HAT, "..22333...", ".2223333..", ".22333333.", "..33333333"];
const FIRE = [
  ["...3...", "..33...", "..333..", ".33233.", ".32223.", "1122211"],
  ["....3..", "...33..", "..333..", ".33233.", ".32223.", "1122211"],
];

export type Walk = {
  // 歩いた分。1字で2マス
  far: number;
  // 道しるべを立てた所(文の終わりが、何字目か)
  signs: number[];
  isResting: boolean;
  // 焚き火のコマ(0か1)
  flame: number;
};

export function draw(screen: Screen, { far, signs, isResting, flame }: Walk) {
  const { width, height, isPhone, set, shade, sprite } = screen;
  const ground = height - (isPhone ? 20 : Math.round(height * 0.11));
  const night = ground - 46;
  // PCの旅人は、本文の窓に隠れない右の余白を歩く
  const me = Math.round(width * (isPhone ? 0.6 : 0.87));
  const moon = isPhone
    ? { x: width * 0.8, y: Math.max(10, ground - 58), size: 8 }
    : { x: width * 0.94, y: height * 0.2, size: 9 };

  // 空。下へ行くほど少し明るい。星と、三日月
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dusk = y > night ? ((y - night) / 46) ** 2 * 0.8 : 0;
      const isStar = y < ground - 20 && hash(x, y * 3) > 0.9968;
      const [dx, dy] = [x - moon.x, y - moon.y];
      const isMoon =
        distance(dx, dy) < moon.size &&
        distance(dx - moon.size * 0.5, dy + moon.size * 0.3) > moon.size * 0.86;
      if (isMoon) set(x, y, 3);
      else if (isStar) set(x, y, hash(x, y) > 0.5 ? 3 : 2);
      else set(x, y, shade(x, y, dusk));
    }
  }

  // 山。遠いほど、ゆっくり流れる
  for (let x = 0; x < width; x++) {
    const slow = x + far * 0.12;
    const back =
      ground -
      16 -
      Math.round(20 * noise(slow * 0.035, 2) + 5 * noise(slow * 0.13, 5));
    for (let y = back; y < ground; y++) {
      set(x, y, y === back || (x + y) & 1 ? 1 : 0);
    }
    const front =
      ground - 3 - Math.round(12 * noise((x + far * 0.4) * 0.045, 9));
    for (let y = front; y < ground; y++) set(x, y, 1);
  }

  // 道ばたのもの。21マスごとに、木か家か、何も無いか
  const fir = (left: number, tall: number) => {
    for (let y = 0; y < tall; y++) {
      const half = Math.floor(y * 0.2 + (y % 5) * 0.55);
      for (let i = -half; i <= half; i++) {
        set(left + i, ground - 3 - tall + y, i < 0 || !((i + y) & 1) ? 2 : 1);
      }
    }
    for (let y = 0; y < 3; y++) set(left, ground - 3 + y, 2);
  };
  const roundTree = (left: number, size: number) => {
    for (let y = -size; y <= size; y++) {
      for (let i = -size; i <= size; i++) {
        if (distance(i, y) >= size + 0.3) continue;
        const light = 1.95 - ((i + y) / size) * 0.55;
        set(left + i, ground - 4 - size + y, shade(i + size, y + 40, light));
      }
    }
    for (let y = 0; y < 4; y++) set(left, ground - 4 + y, 2);
  };
  const first = Math.floor((far - 30) / 21);
  const last = Math.floor((far + width + 30) / 21);
  for (let i = first; i <= last; i++) {
    const left = Math.round(i * 21 + hash(i, 8) * 11 - far);
    const kind = hash(i, 3);
    if (kind < 0.4) fir(left, 15 + Math.floor(hash(i, 5) * 12));
    else if (kind < 0.62) roundTree(left, 4 + Math.floor(hash(i, 6) * 3));
    else if (kind < 0.72) sprite(repaint(HOUSE, { 1: 2 }), left, ground - 8);
  }

  // 道。小石と草も、歩いた分だけ流れる
  for (let x = 0; x < width; x++) {
    const at = x + far;
    for (let y = ground; y < height; y++) {
      const deep = y - ground;
      const isStone = deep < 6 && hash(Math.floor(at / 3), deep) > 0.9;
      const soil = shade(at, y, Math.max(0, 1.1 - deep / 13));
      set(x, y, deep === 0 || isStone ? 2 : soil);
    }
    if (hash(at, 77) > 0.86) set(x, ground - 1, 2);
  }

  for (const at of signs) sprite(SIGN, me - 9 + at * 2 - far, ground - 9);
  if (isResting) {
    sprite(REST, me - 1, ground - 9);
    sprite(FIRE[flame], me + 12, ground - 6);
  } else {
    sprite(WALK[(far >> 2) & 1], me, ground - 13);
  }
}
