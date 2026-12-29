import { describe, it, expect } from "vitest";
import { createScreen } from "../screen";
import { draw, type Orbit } from "./draw";

function paint(orbit: Partial<Orbit>, isPhone = false) {
  const screen = isPhone
    ? createScreen(114, 100, true)
    : createScreen(256, 144, false);
  draw(screen, { step: 0, ends: [], ...orbit });
  return screen;
}

// 2つの絵で、色の違うマスの数
function difference(one: Partial<Orbit>, other: Partial<Orbit>) {
  const [a, b] = [paint(one).dots, paint(other).dots];
  return a.filter((color, i) => color !== b[i]).length;
}

describe("ほしの絵", () => {
  it("書いた分だけ、星が回る", () => {
    expect(difference({ step: 0 }, { step: 0 })).toBe(0);
    expect(difference({ step: 0 }, { step: 4 })).toBeGreaterThan(100);
  });

  it("1文を書き終えるたびに、小さな月が1つ増える。6つで止まる", () => {
    const ends = [20, 40, 60, 80, 100, 120, 140];
    const added = ends.map((step, i) =>
      Math.sign(
        difference(
          { step, ends: ends.slice(0, i + 1) },
          { step, ends: ends.slice(0, i) },
        ),
      ),
    );

    expect(added).toEqual([1, 1, 1, 1, 1, 1, 0]);
  });

  it("スマホでも、星が下の端で切れない", () => {
    const { dots, width } = paint({}, true);
    const bottom = [...dots.slice(-3 * width)];

    // 下の3段は、奥の小さな星だけ
    expect(bottom.filter((color) => color > 0).length).toBeLessThan(10);
  });
});
