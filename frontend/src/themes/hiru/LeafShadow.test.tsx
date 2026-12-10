import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { LeafShadow } from "./LeafShadow";
import { drawLeaves } from "./leaves";

// 影の絵(data URL)から、SVGを取り出す
const svgOf = (picture: string) =>
  decodeURIComponent(
    picture.replace(/^url\("data:image\/svg\+xml,/, "").replace(/"\)$/, ""),
  );

// 絵に描いた紅葉の葉の数
const leafCount = (picture: string) =>
  svgOf(picture).match(/<polygon /g)?.length ?? 0;

describe("LeafShadow", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<LeafShadow />);

    expect(document.querySelector(".leaves")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("手前の紅葉の枝は3本で、葉のかたまりが枝ごとに3つ、あわせて9つ付く", () => {
    render(<LeafShadow />);
    const boughs = document.querySelectorAll(".leaves-near .bough");

    expect(boughs).toHaveLength(3);
    for (const bough of boughs) {
      expect(bough.querySelectorAll(".twig")).toHaveLength(3);
    }
  });

  it("奥には、ぼやけた枝が1本ある", () => {
    render(<LeafShadow />);

    expect(document.querySelectorAll(".leaves-far .bough")).toHaveLength(1);
  });

  it("枝も葉のかたまりも、影の絵(SVG)を背景にして描く", () => {
    render(<LeafShadow />);
    const shapes = document.querySelectorAll<HTMLElement>(".bough, .twig");

    expect(shapes).toHaveLength(13);
    for (const shape of shapes) {
      expect(shape.style.backgroundImage).toMatch(
        /^url\("data:image\/svg\+xml,/,
      );
    }
  });
});

describe("drawLeaves", () => {
  it("開き直しても、同じ枝と葉になる", () => {
    expect(drawLeaves()).toEqual(drawLeaves());
  });

  it("葉のかたまりは、紅葉の葉を5枚ずつ集めて描く", () => {
    const { near } = drawLeaves();
    const twigs = near.flatMap((bough) => bough.twigs);

    expect(twigs.map((twig) => leafCount(twig.picture))).toEqual(
      Array(9).fill(5),
    );
  });

  it("手前の枝は付け根の近くにも葉が4枚、奥の枝は3本に15枚ずつ葉が付く", () => {
    const { near, far } = drawLeaves();

    expect(near.map((bough) => leafCount(bough.picture))).toEqual([4, 4, 4]);
    expect(leafCount(far.picture)).toBe(45);
  });

  it("手前の枝はうっすら、奥の枝は強くぼかす", () => {
    const { near, far } = drawLeaves();
    const blur = (picture: string) =>
      Number(svgOf(picture).match(/stdDeviation="([\d.]+)"/)![1]);

    for (const bough of near) expect(blur(bough.picture)).toBe(2.2);
    expect(blur(far.picture)).toBe(5);
  });
});

describe("葉の影の揺れ方", () => {
  it("手前の枝3本は、しなりやすさも、風を受ける遅れも違う。そろうと、1枚の板が揺れて見える", () => {
    render(<LeafShadow />);
    const boughs = [
      ...document.querySelectorAll<HTMLElement>(".leaves-near .bough"),
    ];
    const bends = boughs.map((bough) => bough.style.getPropertyValue("--bend"));
    const delays = boughs.map((bough) => bough.style.animationDelay);

    expect(new Set(bends).size).toBe(3);
    expect(new Set(delays).size).toBe(3);
  });

  it("奥の枝は、手前の枝より小さく、少し遅れて揺れる", () => {
    const { near, far } = drawLeaves();

    for (const bough of near) {
      expect(far.bend).toBeLessThan(bough.bend);
      expect(far.delay).toBeGreaterThan(bough.delay);
    }
  });

  it("葉のかたまりは、小さく(2.5〜5度)、速く(片道1.1〜2.2秒)そよぐ", () => {
    const twigs = drawLeaves().near.flatMap((bough) => bough.twigs);

    for (const twig of twigs) {
      expect(twig.swing).toBeGreaterThanOrEqual(2.5);
      expect(twig.swing).toBeLessThanOrEqual(5);
      expect(twig.seconds).toBeGreaterThanOrEqual(1.1);
      expect(twig.seconds).toBeLessThanOrEqual(2.2);
    }
  });
});
