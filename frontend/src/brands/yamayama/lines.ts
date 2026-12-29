import { clamp } from "../math";

// 字の高さ。漢字は高く、ひらがなは低く、句読点は0。線の形は、この並びで決まる
export function heightOf(char: string) {
  if (/[\s、。,.!?！？「」]/.test(char)) return 0;
  if (/[一-龠々]/.test(char)) return 1;
  if (/[ァ-ヶーA-Za-z0-9]/.test(char)) return 0.62;
  return 0.14 + ((char.charCodeAt(0) * 37) % 100) / 360;
}

export const heightsOf = (text: string) => [...text].map(heightOf);

// at番目のあたりの、字の高さ。となりの字とならして、なめらかにつなぐ
export function reliefAt(heights: readonly number[], at: number) {
  let [sum, all] = [0, 0];
  for (let i = Math.floor(at) - 4; i <= at + 5; i++) {
    const near = Math.exp(-((i - at) ** 2) / 2.2);
    all += near;
    sum += near * (heights[i] ?? 0);
  }
  return sum / all;
}

// 線の色。1なら手前の色、0なら奥の色
export const tone = (near: number) =>
  `color-mix(in srgb, var(--line-near) ${Math.round(clamp(near) * 100)}%, var(--line-far))`;

// 点をつないだ、1本の線
export const pathOf = (points: readonly (readonly [number, number])[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;
