import { describe, it, expect } from "vitest";
import { heightsOf } from "../lines";
import { barkOf, ringsOf, VIEWS } from "./rings";

const view = VIEWS.pc;

// 線の先が、幹の真ん中からどれだけ離れているか。幹の太さを1とする
const reach = (text: string) => {
  const heights = heightsOf(text);
  const { tip } = ringsOf(view, heights)(heights.length);
  return Math.hypot(tip[0] - view.x, tip[1] - view.y) / view.size;
};

describe("年輪", () => {
  it("白紙では、真ん中に点があるだけ", () => {
    const { rings } = ringsOf(view, [])(0);

    expect(rings).toEqual([]);
    expect(reach("")).toBeLessThan(0.05);
  });

  it("書くほど、外へ巻いていく", () => {
    const far = [40, 120, 240, 400].map((count) => reach("や".repeat(count)));

    expect(far).toEqual([...far].sort((a, b) => a - b));
    expect(far[0]).toBeLessThan(0.3);
    expect(far[3]).toBeGreaterThan(0.75);
  });

  it("漢字が続くと輪の間が広く、ひらがなが続くと狭い", () => {
    expect(reach("山".repeat(40))).toBeGreaterThan(reach("や".repeat(40)));
  });

  it("どれだけ長く書いても、木の皮からはみ出さない", () => {
    const points = (d: string) =>
      [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({
        angle: Math.atan2(+y - view.y, +x - view.x),
        far: Math.hypot(+x - view.x, +y - view.y),
      }));
    const bark = points(barkOf(view)[0]);
    const heights = heightsOf("山".repeat(3000));
    const { rings } = ringsOf(view, heights)(heights.length);

    for (const { angle, far } of points(rings[rings.length - 1].d)) {
      // 同じ向きの皮と比べる
      const near = bark.reduce((a, b) =>
        Math.cos(b.angle - angle) > Math.cos(a.angle - angle) ? b : a,
      );
      expect(far).toBeLessThan(near.far);
    }
  });
});
