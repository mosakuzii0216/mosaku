import { distance, hash } from "../../math";
import type { Screen } from "../screen";
import { HOUSE, SIGN, repaint } from "../sprites";

// 夜から朝までのコマの数
export const LAST = 16;
export const PALETTE = ["#0c0d17", "#2b3476", "#e8694a", "#ffd9a0"];

// 太陽の真ん中と大きさ・丘の高さ・家と道しるべの場所。画面の幅と高さに対する割合で決める
const PC = { sun: 0.86, size: 0.13, land: 0.13, home: 0.05, sign: 0.77 };
const PHONE = { sun: 0.6, size: 0.3, land: 0.23, home: 0.1, sign: 0.84 };

// stepが0なら夜、LASTなら朝
export function draw(screen: Screen, step: number) {
  const { width, height, isPhone, set, shade, sprite } = screen;
  const place = isPhone ? PHONE : PC;
  const morning = step / LAST;
  const land = height - Math.round(place.land * (isPhone ? width : height));
  const hill = (x: number) =>
    land +
    Math.sin((x / width) * 5.2 + 1) * 2.4 +
    Math.sin((x / width) * 13) * 1.2;
  const sun = { x: place.sun * width, size: place.size * width };
  const sunY = land + 3 + sun.size * 1.12 * (1 - morning);

  // 朝の色が始まる高さ。明るくなるほど、上まで届く
  const from = 0.66 - 0.4 * morning;
  const sky = (x: number, y: number) => {
    const isSun = distance(x - sun.x, y - sunY) < sun.size;
    if (isSun) return 2 + Math.max(0, (sunY - y) / sun.size) ** 0.8 * 0.98;
    const near = Math.max(0, (y / land - from) / (1 - from));
    const light = near ** 2 * (0.7 + 0.85 * morning);
    // 星は、明るくなる順に消えていく
    const isStar = hash(x, y) > 0.9962 && hash(y, x) > morning * 1.05;
    return light < 0.3 && isStar ? 3 : light;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = y > hill(x) ? 0 : shade(x, y, Math.min(sky(x, y), 2.99));
      set(x, y, color);
    }
  }

  // 丘の上の家と道しるべは、影だけ。明るくなると、窓の灯りが消える
  const home = Math.round(place.home * width);
  const sign = Math.round(place.sign * width);
  const lamp = morning > 0.7 ? 0 : 3;
  sprite(
    repaint(HOUSE, { 1: 0, 3: lamp }),
    home,
    Math.round(hill(home + 5)) - 7,
  );
  sprite(repaint(SIGN, { 3: 0 }), sign, Math.round(hill(sign + 4)) - 8);
}
