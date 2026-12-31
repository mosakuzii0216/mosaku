import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { Budou } from "./Budou";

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

describe.each(SCREENS)("ぶどう(%s)", (_, isPhone) => {
  beforeEach(() => setPhone(isPhone));

  // ふくらんで出てくるのは、ぶどうの粒だけ
  it.each([
    [0, 0],
    [2, 1],
    [10, 2],
    [74, 10],
    [400, 10],
  ])("%i字で、実が%i粒", (letters, grapes) => {
    const { container } = render(<Budou text={"あ".repeat(letters)} />);

    expect(container.querySelectorAll(".paper-swell.is-on")).toHaveLength(
      grapes,
    );
  });
});
