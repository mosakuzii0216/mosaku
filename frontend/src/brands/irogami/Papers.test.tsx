import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { Papers, type Art } from "./Papers";
import { Ball } from "./shapes";

const ART: Art = {
  pc: {
    viewBox: "0 0 160 90",
    cuts: [
      { paper: 1, shape: <Ball r={1} /> },
      { paper: 2, shape: <Ball r={1} />, letters: 5 },
      { paper: 3, shape: <Ball r={1} />, sentences: 2 },
    ],
  },
  phone: {
    viewBox: "0 108 100 92",
    cuts: [{ paper: 4, shape: <Ball r={1} /> }],
  },
};

// 出ている紙の、色の番号
const papersOn = (text: string) => {
  const { container } = render(<Papers text={text} art={ART} />);
  return [...container.querySelectorAll(".paper.is-on")].map((paper) =>
    paper.parentElement?.getAttribute("fill"),
  );
};

afterEach(() => vi.unstubAllGlobals());

describe("Papers", () => {
  it("書いた字数と文の数が足りた紙だけを、出す", () => {
    expect(papersOn("")).toEqual(["var(--paper-1)"]);
    expect(papersOn("朝だ眠い")).toEqual(["var(--paper-1)"]);
    expect(papersOn("朝だ眠いな")).toEqual([
      "var(--paper-1)",
      "var(--paper-2)",
    ]);
    expect(papersOn("朝。夜。")).toEqual(["var(--paper-1)", "var(--paper-3)"]);
  });

  it("スマホでは、スマホの絵を貼る", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    expect(papersOn("")).toEqual(["var(--paper-4)"]);
  });

  it("飾りなので、読み上げには出さない", () => {
    const { container } = render(<Papers text="" art={ART} />);

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});
