import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { DawnSky } from "./DawnSky";

const findStars = () => [
  ...document.querySelectorAll<HTMLElement>(".dawn-star"),
];

// 星の高さ。0が下、1が上。calc(var(--height) * 0.8) の 0.8 を取り出す
const heightOf = (star: HTMLElement) =>
  Number(star.style.bottom.match(/\* ([\d.]+)\)$/)![1]);

describe("DawnSky", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<DawnSky />);

    expect(document.querySelector(".sky")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("星は16個で、左右の余白に8個ずつ", () => {
    render(<DawnSky />);
    const stars = findStars();

    expect(stars.filter((star) => star.style.left)).toHaveLength(8);
    expect(stars.filter((star) => star.style.right)).toHaveLength(8);
  });

  it("星は空の上の方(上から半分)にだけある。下の方は紅が差していて、星が見えない", () => {
    render(<DawnSky />);

    for (const star of findStars()) {
      expect(heightOf(star)).toBeGreaterThan(0.5);
      expect(heightOf(star)).toBeLessThan(1);
    }
  });
});
