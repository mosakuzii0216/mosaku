import { clamp, noise } from "../../math";
import { FULL } from "../../words";
import { pathOf } from "../lines";

type View = {
  width: number;
  height: number;
  // 幹の真ん中と、太さ(半径)
  x: number;
  y: number;
  size: number;
};

export const VIEWS: Record<"pc" | "phone", View> = {
  pc: { width: 160, height: 90, x: 153, y: 56, size: 25.5 },
  phone: { width: 100, height: 84, x: 50, y: 42, size: 32 },
};

type Point = readonly [number, number];

// 幹の形。まん丸ではなく、少しいびつで、ざらついている
function trunk({ x, y, size }: View) {
  return (angle: number, radius: number, at: number): Point => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const shape = 0.86 + 0.28 * noise(cos * 1.1 + 7.3, sin * 1.1 + 4.1);
    const rough = (noise(cos * 5 + 20, sin * 5 + at * 0.05) - 0.5) * 0.022;
    const far = radius * shape + rough * size;
    return [x + cos * far, y + sin * far];
  };
}

// 木の皮。書きはじめから見えている、外の2本
export const barkOf = (view: View) =>
  [1.055, 1.12].map((far) => {
    const at = trunk(view);
    const turn = Array.from({ length: 121 }, (_, i) =>
      at((i * Math.PI) / 60, view.size * far, far * 90),
    );
    return `${pathOf(turn)}Z`;
  });

// 渦を巻く1本の線。漢字のところは輪の間が広く、ひらがなは狭い
export function ringsOf(view: View, heights: readonly number[]) {
  const count = heights.length;
  const all = Math.max(FULL, count);
  // 1周に並べる字数。長く書いても輪がつぶれないように、1周に並ぶ字を増やしていく
  const lap = 6.7 * (all / FULL) ** 0.85;

  // 1字で、どれだけ外へ広がるか。400字で、皮のすぐ内側に着く
  const wide = heights.map((height, i) => {
    const [before, after] = [
      heights[i - 1] ?? height,
      heights[i + 1] ?? height,
    ];
    return 0.42 + (before + height * 2 + after) / 4;
  });
  const total = wide.reduce((sum, w) => sum + w, 0) + (all - count) * 0.87;
  const radius = [0];
  for (const w of wide) {
    radius.push(radius[radius.length - 1] + (w * view.size * 0.97) / total);
  }

  const place = trunk(view);
  const at = (n: number) => {
    const i = Math.min(Math.floor(n), count);
    const next = radius[i + 1] ?? radius[i];
    const far = radius[i] + (next - radius[i]) * (n - i);
    return place((n / lap) * Math.PI * 2 - Math.PI / 2, far, n);
  };

  // lapごとに切った1周ぶん。色を、周ごとに変えるため。小さい輪は、少ない点でなめらかに見える
  const arc = (from: number, to: number) => {
    const far = radius[Math.min(Math.ceil(to), count)] / view.size;
    const steps = Math.max(2, Math.ceil(((to - from) / lap) * (20 + 60 * far)));
    return pathOf(
      Array.from({ length: steps + 1 }, (_, i) =>
        at(from + ((to - from) * i) / steps),
      ),
    );
  };
  // 巻き終わった輪は、伸びる途中で形が変わらない。1度だけ計算する
  const done = new Map<number, string>();
  const ring = (i: number) => {
    if (!done.has(i)) done.set(i, arc(i * lap, (i + 1) * lap));
    return done.get(i)!;
  };

  // writtenは、何字目まで巻いたか
  return (written: number) => {
    const end = Math.min(written, count);
    const laps = Math.ceil(end / lap);
    return {
      tip: at(end),
      rings: Array.from({ length: laps }, (_, i) => ({
        d: i < laps - 1 ? ring(i) : arc(i * lap, end),
        // いま書いている外の輪ほど、明るい
        near: clamp(1 - (laps - 1 - i) / 9),
      })),
    };
  };
}
