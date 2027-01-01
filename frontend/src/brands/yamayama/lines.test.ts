import { describe, it, expect } from "vitest";
import { heightOf, heightsOf, pathOf, reliefAt } from "./lines";

describe("heightOf", () => {
  it("漢字・カタカナ・ひらがなの順に高くて、句読点は0", () => {
    const [kanji, katakana, hiragana, mark] = [..."山ヤや。"].map(heightOf);

    expect(kanji).toBeGreaterThan(katakana);
    expect(katakana).toBeGreaterThan(hiragana);
    expect(hiragana).toBeGreaterThan(mark);
    expect(mark).toBe(0);
  });
});

describe("reliefAt", () => {
  it("となりの字とならして、段差をなくす", () => {
    const heights = heightsOf("山山山山山山。。。。。。");
    const slope = [3, 4, 5, 6, 7, 8].map((at) => reliefAt(heights, at));

    // 山から谷へ、少しずつ下りる
    expect(slope).toEqual([...slope].sort((a, b) => b - a));
    expect(slope[2]).toBeGreaterThan(0.5);
    expect(slope[3]).toBeLessThan(0.5);
  });

  it("字の無い所は、0になる", () => {
    expect(reliefAt(heightsOf("山山"), 20)).toBe(0);
    expect(reliefAt([], 0)).toBe(0);
  });
});

describe("pathOf", () => {
  it("点を順につなぐ", () => {
    expect(
      pathOf([
        [0, 1],
        [2.345, 3],
      ]),
    ).toBe("M0.00 1.00L2.35 3.00");
  });
});
