import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { Mikan } from "./Mikan";

// スマホの幅のときと、PCの幅のときの、両方で見る
const SCREENS: [string, boolean][] = [
  ["PC", false],
  ["スマホ", true],
];
const setPhone = (matches: boolean) =>
  vi.stubGlobal("matchMedia", () => ({
    matches,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));

afterEach(() => vi.unstubAllGlobals());

describe.each(SCREENS)("みかん(%s)", (_, isPhone) => {
  beforeEach(() => setPhone(isPhone));

  // 回る紙は、房だけ
  it.each([
    [0, 0],
    [4, 1],
    [13, 2],
    [76, 9],
    [400, 9],
  ])("%i字で、房が%i個", (letters, slices) => {
    const { container } = render(<Mikan text={"あ".repeat(letters)} />);

    const turning = container.querySelectorAll(".paper-turning .is-on");
    expect(turning).toHaveLength(slices);
  });

  it("40字を過ぎたら、書いた分だけ輪が回る", () => {
    const turn = (letters: number) =>
      render(<Mikan text={"あ".repeat(letters)} />)
        .container.querySelector<HTMLElement>(".papers")
        ?.style.getPropertyValue("--paper-turn");

    expect(turn(40)).toBe("0deg");
    expect(turn(50)).toBe("6deg");
    expect(turn(140)).toBe("60deg");
  });
});
