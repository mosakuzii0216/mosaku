export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

// 真ん中からの遠さ。Math.hypotは遅いので、1マスごとに測るドットの絵では、こちらを使う
export const distance = (x: number, y: number) => Math.sqrt(x * x + y * y);

// 場所で決まる、でたらめな数(0〜1)。同じ場所なら、いつ描いても同じ数になる
export function hash(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// となりとなめらかにつながる、でたらめな数(0〜1)。山の形や、星の模様に使う
export function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(x - i), ease(y - j)];
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  );
}
