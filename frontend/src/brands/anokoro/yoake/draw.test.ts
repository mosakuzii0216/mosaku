import { describe, it, expect } from "vitest";
import { createScreen, type Screen } from "../screen";
import { draw, LAST } from "./draw";

function paint(step: number, isPhone = false) {
  const screen = isPhone
    ? createScreen(114, 100, true)
    : createScreen(256, 144, false);
  draw(screen, step);
  return screen;
}

// 左上から、幅と高さの何割かの中にある、いちばん明るい点(3)の数
const lights = (
  { width, height, dots }: Screen,
  right: number,
  bottom: number,
) =>
  dots.filter(
    (color, i) =>
      color === 3 &&
      i % width < width * right &&
      Math.floor(i / width) < height * bottom,
  ).length;

describe.each([
  ["PC", false],
  ["スマホ", true],
])("よあけの絵(%s)", (_, isPhone) => {
  it("書き進めるほど、空が明るくなる", () => {
    const light = [0, 4, 8, 12, LAST].map((step) =>
      paint(step, isPhone).dots.reduce((sum, color) => sum + color, 0),
    );

    expect(light).toEqual([...light].sort((a, b) => a - b));
    expect(new Set(light).size).toBe(light.length);
  });

  it("夜の星は、朝には消えている", () => {
    // 太陽より左の空
    expect(lights(paint(0, isPhone), 0.28, 0.6)).toBeGreaterThan(0);
    expect(lights(paint(LAST, isPhone), 0.28, 0.6)).toBe(0);
  });
});
