import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { DawnSky } from "./DawnSky";

const findStars = () => [
  ...document.querySelectorAll<HTMLElement>(".dawn-star"),
];

// 星が消え始めるまでの秒数
const waitOf = (star: HTMLElement) => parseFloat(star.style.animationDelay);

// 星の高さ。0が下、1が上。calc(var(--height) * 0.8) の 0.8 を取り出す
const heightOf = (star: HTMLElement) =>
  Number(star.style.bottom.match(/\* ([\d.]+)\)$/)![1]);

describe("DawnSky", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<DawnSky />);

    for (const layer of document.querySelectorAll(".dawn, .sky")) {
      expect(layer).toHaveAttribute("aria-hidden", "true");
    }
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

  it("開いてから2分は、どの星も消え始めない。最後の星も9分には消え始める", () => {
    render(<DawnSky />);
    const waits = findStars().map(waitOf);

    expect(Math.min(...waits)).toBe(120);
    // 1つが消えるのに60秒かかるので、夜が明けきる10分には全部消えている
    expect(Math.max(...waits)).toBe(540);
  });

  it("星は1つずつ、暗い(小さい)星から順に消えていく", () => {
    render(<DawnSky />);
    const stars = findStars().sort((a, b) => waitOf(a) - waitOf(b));
    const sizes = stars.map((star) => parseFloat(star.style.width));

    expect(new Set(stars.map(waitOf)).size).toBe(16);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  });
});
