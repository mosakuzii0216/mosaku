import { describe, it, expect } from "vitest";
import { makeStars } from "./stars";

describe("makeStars", () => {
  const stars = makeStars(40);

  it("頼んだ数だけ、星を作る", () => {
    expect(stars).toHaveLength(40);
  });

  it("開き直しても、同じ夜空になる", () => {
    expect(makeStars(40)).toEqual(stars);
  });

  it("左と右に、半分ずつ置く", () => {
    const count = (side: string) =>
      stars.filter((star) => star.side === side).length;

    expect(count("left")).toBe(20);
    expect(count("right")).toBe(20);
  });

  it("どの星も、余白からはみ出さない", () => {
    for (const { x, y } of stars) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(1);
    }
  });

  it("小さな星が多くて、大きな星はたまに混ざる", () => {
    const count = (size: number) =>
      stars.filter((star) => star.size === size).length;

    expect(count(1)).toBeGreaterThan(count(2));
    expect(count(2)).toBeGreaterThan(count(3));
    expect(count(3)).toBeGreaterThan(0);
  });

  it("またたきが、そろわない", () => {
    const delays = new Set(stars.map((star) => star.delay));

    expect(delays.size).toBe(40);
  });
});
