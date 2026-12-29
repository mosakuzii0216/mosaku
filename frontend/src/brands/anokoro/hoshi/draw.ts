import { clamp, distance, hash, noise } from "../../math";
import type { Screen } from "../screen";

export const PALETTE = ["#120b20", "#4a2c80", "#e2668f", "#ffe1b4"];

// 輪は、少し左へ傾ける。光は左上から
const TILT = -0.34;
const LIGHT = { x: -0.56, y: -0.46, z: 0.69 };

// 小さな月。生まれる向きと大きさ。1文で1つ、6つまで増える。
// PCでは右の端が画面の外なので、見える向きで生まれるようにする
const MOONS = [
  { start: 3.9, size: 0.17 },
  { start: 5.1, size: 0.11 },
  { start: 4.5, size: 0.14 },
  { start: 1.2, size: 0.1 },
  { start: 2.7, size: 0.13 },
  { start: 1.9, size: 0.1 },
];

export type Orbit = {
  // 星が回った分。1字で1つ進む
  step: number;
  // 文の終わりが、何字目か。そこで月が生まれる
  ends: number[];
};

export function draw(screen: Screen, { step, ends }: Orbit) {
  const { width, height, isPhone, set, shade } = screen;
  const size = width * (isPhone ? 0.23 : 0.092);
  const center = isPhone
    ? { x: width * 0.5, y: height - size * 1.5 }
    : { x: width * 0.865, y: height * 0.6 };
  const [cos, sin] = [Math.cos(TILT), Math.sin(TILT)];
  const spin = step * 0.055;
  const drift = Math.floor(step / 5);

  // 奥の星。回るのに合わせて、少しだけ横へ流れる
  const star = (x: number, y: number) => {
    const bright = hash((x + drift) % 997, y + 31);
    if (bright > 0.9985) return 3;
    if (bright > 0.997) return 2;
    return bright > 0.9955 ? 1 : 0;
  };

  // 大きな星の色。x・yは、真ん中から半径いくつ分か
  const globe = (x: number, y: number, tilted: { x: number; y: number }) => {
    const z = Math.sqrt(1 - x * x - y * y);
    const light = Math.max(0, x * LIGHT.x + y * LIGHT.y + z * LIGHT.z);
    const lat = Math.asin(clamp(tilted.y, -1, 1));
    const lon = Math.atan2(tilted.x, z) + spin;
    const swirl = noise(
      Math.cos(lon) * 1.7 + 5,
      Math.sin(lon) * 1.7 + lat * 2.4 + 9,
    );
    const band = Math.sin(lat * 8.5 + swirl * 5.2);
    return 0.35 + light * 2.35 + band * 0.55 * Math.max(0.15, light);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      set(x, y, star(x, y));
      const [dx, dy] = [(x - center.x) / size, (y - center.y) / size];
      if (Math.abs(dx) > 2.3 || Math.abs(dy) > 2.3) continue;

      const tilted = { x: dx * cos + dy * sin, y: dy * cos - dx * sin };
      const isGlobe = dx * dx + dy * dy < 1;
      if (isGlobe)
        set(x, y, shade(x, y, clamp(globe(dx, dy, tilted), 0, 2.99)));

      // 輪は、星の手前だけを通す。奥の半分は、星に隠れる
      const out = distance(tilted.x, tilted.y / 0.27);
      const isRing = out > 1.34 && out < 2.12 && !(out > 1.72 && out < 1.8);
      if (!isRing || (isGlobe && tilted.y <= 0)) continue;
      const isShadow =
        !isGlobe && tilted.y < 0 && tilted.x > 0.3 && tilted.x < 1.55;
      const grain = (noise(out * 13, 4) - 0.5) * 1.7;
      set(x, y, shade(x, y, clamp((isShadow ? 0.5 : 1.9) + grain, 0, 2.99)));
    }
  }

  for (const [i, end] of ends.slice(0, MOONS.length).entries()) {
    const angle = MOONS[i].start + (step - end) * 0.012;
    const radius = MOONS[i].size * size + 1;
    const left = center.x + Math.cos(angle) * size * 2.02;
    const top = center.y + Math.sin(angle) * size * 1.5;
    for (let y = -4; y <= 4 + radius; y++) {
      for (let x = -5; x <= 5 + radius; x++) {
        if (distance(x, y) >= radius) continue;
        const [mx, my] = [Math.round(left + x), Math.round(top + y)];
        set(mx, my, shade(mx, my, 2.7 - ((x + y) / radius) * 0.9));
      }
    }
  }
}
