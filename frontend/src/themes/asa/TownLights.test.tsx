import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { TownLights } from "./TownLights";

const findAll = (selector: string) => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

// 左の余白と右の余白に、いくつずつあるか
const countSides = (lights: HTMLElement[]) => ({
  left: lights.filter((light) => light.style.left).length,
  right: lights.filter((light) => light.style.right).length,
});

describe("TownLights", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<TownLights />);

    expect(document.querySelector(".town")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("街の灯は30で、左右の余白に15ずつ", () => {
    render(<TownLights />);

    expect(
      countSides(findAll(".town > .window-light, .town > .street-light")),
    ).toEqual({ left: 15, right: 15 });
  });

  it("そのうち6つは街灯で、左右に3つずつ", () => {
    render(<TownLights />);

    expect(countSides(findAll(".street-light"))).toEqual({
      left: 3,
      right: 3,
    });
  });

  it("窓の灯は20~45秒で一回りして、ついては消える。そろわないように、窓ごとに間合いも始まりもずらす", () => {
    render(<TownLights />);
    const windows = findAll(".window-light");
    const seconds = windows.map((light) =>
      parseFloat(light.style.animationDuration),
    );
    const delays = windows.map((light) =>
      parseFloat(light.style.animationDelay),
    );

    for (const second of seconds) {
      expect(second).toBeGreaterThanOrEqual(20);
      expect(second).toBeLessThanOrEqual(45);
    }
    expect(new Set(seconds).size).toBeGreaterThan(20);
    expect(new Set(delays).size).toBeGreaterThan(20);
  });
});
