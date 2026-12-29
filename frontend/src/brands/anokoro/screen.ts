import { clamp } from "../math";

// 網点の並び。半端な濃さを、2色の点の混ざり具合で見せる(4×4のベイヤー配列)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (order) => (order + 0.5) / 16,
);

// 1マスずつ、4色のどれか(0〜3。0がいちばん暗い)を置いていく画面
export function createScreen(width: number, height: number, isPhone: boolean) {
  const dots = new Uint8Array(width * height);

  const set = (x: number, y: number, color: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    dots[y * width + x] = color;
  };

  // 0〜3の間の濃さを、そのマスの色にする。1.5なら、1と2の点が半分ずつ散る
  const shade = (x: number, y: number, value: number) => {
    const color = Math.floor(value);
    const isNext = value - color > BAYER[(y & 3) * 4 + (x & 3)];
    return clamp(color + (isNext ? 1 : 0), 0, 3);
  };

  // 字で描いた絵を置く。数字は色で、「.」のところは何も置かない
  const sprite = (rows: readonly string[], left: number, top: number) => {
    rows.forEach((row, y) => {
      [...row].forEach((color, x) => {
        if (color !== ".") set(left + x, top + y, Number(color));
      });
    });
  };

  return { width, height, isPhone, dots, set, shade, sprite };
}

export type Screen = ReturnType<typeof createScreen>;
