import { describe, it, expect } from "vitest";
import { createScreen } from "../screen";
import { draw, type Walk } from "./draw";

function paint(walk: Partial<Walk>) {
  const screen = createScreen(256, 144, false);
  draw(screen, { far: 0, signs: [], isResting: false, flame: 0, ...walk });
  return screen;
}

// 2つの絵で、色の違うマスの、いちばん左
function firstDifference(one: Partial<Walk>, other: Partial<Walk>) {
  const [a, b] = [paint(one), paint(other)];
  const xs = [...a.dots.keys()]
    .filter((i) => a.dots[i] !== b.dots[i])
    .map((i) => i % a.width);
  return Math.min(...xs);
}

describe("みちの絵", () => {
  it("歩いた分だけ、立てた道しるべが後ろへ流れる", () => {
    const signAt = (far: number) =>
      firstDifference({ far, signs: [10] }, { far });

    expect(signAt(40) - signAt(60)).toBe(20);
  });

  it("休むと、旅人が座って、焚き火が揺れる", () => {
    const rest = { isResting: true };

    expect(paint(rest).dots).not.toEqual(paint({}).dots);
    expect(paint({ ...rest, flame: 1 }).dots).not.toEqual(paint(rest).dots);
    // 歩いているあいだは、焚き火を出さない
    expect(paint({ flame: 1 }).dots).toEqual(paint({}).dots);
  });
});
