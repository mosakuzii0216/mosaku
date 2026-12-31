import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { Soda } from "./Soda";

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

describe.each(SCREENS)("クリームソーダ(%s)", (_, isPhone) => {
  beforeEach(() => setPhone(isPhone));

  const count = (text: string, papers: string) =>
    render(<Soda text={text} />).container.querySelectorAll(papers).length;

  it("1文でアイスとストロー、2文でさくらんぼ、3文でレモンがのる", () => {
    const dropped = [0, 1, 2, 3].map((sentences) =>
      count("朝だ。".repeat(sentences), ".paper-drop.is-on"),
    );

    expect(dropped).toEqual([0, 2, 3, 4]);
  });

  it("書くほど、波と泡がのぼって、60字で全部そろう", () => {
    const risen = [0, 12, 32, 60].map((letters) =>
      count("あ".repeat(letters), ".paper-rise.is-on"),
    );

    expect(risen).toEqual([...new Set(risen)].sort((a, b) => a - b));
    expect(risen[3]).toBe(count("", ".paper-rise"));
  });
});
