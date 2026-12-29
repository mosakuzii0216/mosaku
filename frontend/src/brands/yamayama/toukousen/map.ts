import { clamp, noise } from "../../math";

type Point = [number, number];

// 山。横・縦・横の広がり・縦の広がり・高さ
type Hill = [number, number, number, number, number];

const heightAt = (hills: Hill[], x: number, y: number) =>
  hills.reduce(
    (sum, [cx, cy, w, h, up]) =>
      sum + up * Math.exp(-(((x - cx) / w) ** 2) - ((y - cy) / h) ** 2),
    0,
  ) +
  (noise(x * 0.055 + 3, y * 0.055) - 0.5) * 0.42 +
  (noise(x * 0.15, y * 0.15 + 8) - 0.5) * 0.1;

// 同じ高さの所をつないだ線。マス目ごとに、線が横切る2点を結ぶ
export function contoursOf({ hills, width, top, height }: View) {
  const step = 1.25;
  const rows = Array.from({ length: Math.ceil(height / step) + 1 }, (_, j) =>
    Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) =>
      heightAt(hills, i * step, top + j * step),
    ),
  );
  return Array.from({ length: 16 }, (_, n) => {
    const level = -0.06 + n * 0.075;
    let d = "";
    for (let j = 0; j + 1 < rows.length; j++) {
      for (let i = 0; i + 1 < rows[0].length; i++) {
        const a = rows[j][i] - level;
        const b = rows[j][i + 1] - level;
        const c = rows[j + 1][i + 1] - level;
        const e = rows[j + 1][i] - level;
        const [x, y] = [i * step, top + j * step];
        const cross: Point[] = [];
        if (a * b < 0) cross.push([x + (step * a) / (a - b), y]);
        if (b * c < 0) cross.push([x + step, y + (step * b) / (b - c)]);
        if (c * e < 0) cross.push([x + step - (step * c) / (c - e), y + step]);
        if (e * a < 0) cross.push([x, y + step - (step * e) / (e - a)]);
        for (let k = 0; k + 1 < cross.length; k += 2) {
          const [from, to] = [cross[k], cross[k + 1]];
          d += `M${from.map((v) => v.toFixed(2)).join(" ")}L${to.map((v) => v.toFixed(2)).join(" ")}`;
        }
      }
    }
    return d;
  });
}

// 点を通る、なめらかな道。0から1で、同じ速さで進む。向きも返す
export function routeOf(points: Point[]) {
  const at = (i: number) => points[clamp(i, 0, points.length - 1)];
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const curve = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3);
      line.push([curve(0), curve(1)]);
    }
  }
  line.push(points[points.length - 1]);

  const far = [0];
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    far.push(far[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  return (t: number) => {
    const want = clamp(t) * far[far.length - 1];
    let i = 1;
    while (i < far.length - 1 && far[i] < want) i++;
    const [p, q] = [line[i - 1], line[i]];
    const k = (want - far[i - 1]) / (far[i] - far[i - 1] || 1);
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const long = Math.hypot(dx, dy) || 1;
    return {
      x: p[0] + dx * k,
      y: p[1] + dy * k,
      side: [-dy / long, dx / long] as Point,
    };
  };
}

type View = {
  width: number;
  // 地図の上の端と、そこからの高さ。PCは、縦に長い窓でも切れ目が出ないように、上へ広く取る
  top: number;
  height: number;
  hills: Hill[];
  // 道の通る点。最後が、いちばん高い山の上
  points: Point[];
};

export const VIEWS: Record<"pc" | "phone", View> = {
  pc: {
    width: 160,
    top: -30,
    height: 120,
    hills: [
      [143, 26, 20, 19, 1],
      [15, 34, 17, 20, 0.82],
      [28, 80, 20, 13, 0.6],
      [122, 86, 22, 11, 0.56],
      [74, 98, 34, 14, 0.52],
    ],
    points: [
      [5, 72],
      [17, 66],
      [28, 73],
      [44, 82],
      [64, 80],
      [84, 85],
      [106, 80],
      [122, 72],
      [131, 58],
      [148, 57],
      [153, 44],
      [139, 39],
      [143, 26],
    ],
  },
  phone: {
    width: 100,
    top: -12,
    height: 86,
    hills: [
      [70, 8, 25, 20, 1],
      [18, 42, 20, 20, 0.74],
      [96, 58, 18, 16, 0.62],
      [46, 80, 26, 12, 0.5],
    ],
    points: [
      [5, 63],
      [20, 58],
      [33, 64],
      [48, 56],
      [41, 43],
      [51, 33],
      [68, 40],
      [84, 33],
      [86, 19],
      [73, 16],
      [70, 6],
    ],
  },
};
