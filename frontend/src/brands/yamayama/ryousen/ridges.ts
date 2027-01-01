import { clamp, noise } from "../../math";
import { FULL } from "../../words";
import { reliefAt } from "../lines";

// 山が1つ。xは場所、wideは広がり
const hill = (x: number, at: number, wide: number) =>
  Math.exp(-(((x - at) / wide) ** 2));

type View = {
  width: number;
  height: number;
  // 線の数と、いちばん奥と手前の線の高さ(上から何割か)
  rows: number;
  far: number;
  near: number;
  // 山の高さ(画面の何割か)と、1本の線に並べる字数
  peak: number;
  letters: number;
  // 場所ごとの、山の出やすさ。日記の後ろは、谷にする
  land: (x: number) => number;
};

export const VIEWS: Record<"pc" | "phone", View> = {
  pc: {
    width: 160,
    height: 90,
    rows: 14,
    far: 0.68,
    near: 0.95,
    peak: 0.66,
    letters: 46,
    land: (x) => 0.05 + 0.95 * (hill(x, 0.1, 0.12) + hill(x, 0.89, 0.13)),
  },
  phone: {
    width: 100,
    height: 84,
    rows: 13,
    far: 0.5,
    near: 0.94,
    peak: 0.72,
    letters: 30,
    land: (x) =>
      0.07 + 0.93 * (hill(x, 0.08, 0.2) + 0.86 * hill(x, 0.92, 0.24)),
  },
};

const POINTS = 150;

// 山の線を、奥から順に。いちばん手前が書き出しで、書き進めた分は、奥の線になる
export function ridges(
  { width, height, rows, far, near, peak, letters, land }: View,
  heights: readonly number[],
  written: number,
) {
  const all = Math.max(FULL, heights.length);
  return Array.from({ length: rows }, (_, row) => {
    const front = row / (rows - 1);
    const base = (far + (near - far) * front ** 1.2) * height;
    const first = (1 - front) * (all - letters);
    const tall = peak * height * (0.72 + 0.28 * noise(row * 0.7, 3));

    let d = `M-3 ${height + 5}L-3 ${base.toFixed(2)}`;
    for (let i = 0; i <= POINTS; i++) {
      const x = i / POINTS;
      const at = first + x * letters;
      // まだ書いていないところは、平らなまま。書いたところから、少しずつ持ち上がる
      const grown = clamp((written - at) / 8);
      const up = grown === 0 ? 0 : reliefAt(heights, at) * grown;
      const rough = 0.82 + 0.36 * noise(x * 46, row * 1.7);
      const y = base - up ** 1.5 * rough * tall * land(x);
      d += `L${(x * width).toFixed(1)} ${y.toFixed(2)}`;
    }
    return { front, d: `${d}L${width + 3} ${base.toFixed(2)}V${height + 5}` };
  });
}
