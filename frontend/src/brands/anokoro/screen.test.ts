import { describe, it, expect } from "vitest";
import { createScreen } from "./screen";

describe("createScreen", () => {
  it("半端な濃さは、2色の点を混ぜて見せる", () => {
    const { shade } = createScreen(4, 4, false);
    const colors = Array.from({ length: 16 }, (_, i) =>
      shade(i % 4, i >> 2, 1.25),
    );

    // 1と2の間の、4分の1の所。16マスのうち、4マスだけ2になる
    expect(colors.filter((color) => color === 2)).toHaveLength(4);
    expect(colors.filter((color) => color === 1)).toHaveLength(12);
  });

  it("字で描いた絵を置く。「.」のところは、前の色が残る", () => {
    const { sprite, dots } = createScreen(3, 2, false);
    dots.fill(1);

    sprite(["3.3", ".2."], 0, 0);

    expect([...dots]).toEqual([3, 1, 3, 1, 2, 1]);
  });

  it("画面からはみ出した分は、置かない", () => {
    const { sprite, dots } = createScreen(2, 2, false);

    sprite(["333", "333", "333"], -1, -1);
    expect([...dots]).toEqual([3, 3, 3, 3]);

    dots.fill(0);
    sprite(["3"], 2, 0);
    expect([...dots]).toEqual([0, 0, 0, 0]);
  });
});
