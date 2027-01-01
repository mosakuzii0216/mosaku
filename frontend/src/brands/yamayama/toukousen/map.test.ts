import { describe, it, expect } from "vitest";
import { contoursOf, routeOf, VIEWS } from "./map";

describe.each(["pc", "phone"] as const)("等高線の地図(%s)", (screen) => {
  const view = VIEWS[screen];
  const { points } = view;

  it("道は、はじめの点から出て、最後の点(山頂)に着く", () => {
    const route = routeOf(points);
    const [start, end] = [route(0), route(1)];

    expect([start.x, start.y]).toEqual(points[0]);
    expect([end.x, end.y]).toEqual(points[points.length - 1]);
  });

  it("どこを歩いていても、1字で進む長さは同じ", () => {
    const route = routeOf(points);
    const steps = Array.from({ length: 40 }, (_, i) => {
      const [a, b] = [route(i / 40), route((i + 1) / 40)];
      return Math.hypot(b.x - a.x, b.y - a.y);
    });

    // 角を曲がる所だけ、直線で測るぶん少し短い
    expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.35);
  });

  it("低い所から高い所まで、どの高さの線も引く", () => {
    const contours = contoursOf(view);

    expect(contours).toHaveLength(16);
    expect(contours.every((d) => d.startsWith("M"))).toBe(true);
  });
});
