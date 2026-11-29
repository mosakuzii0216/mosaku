import { describe, it, expect } from "vitest";
import { WORDS, pickWord } from "./words";

describe("pickWord", () => {
  // 2026年11月27日は、1970年1月1日から20784日後。3で割り切れるので「一」になる
  const words = ["一", "二", "三"];

  it("同じ日なら、夜中に開いても夜遅くに開いても同じ言葉になる", () => {
    expect(pickWord(words, new Date(2026, 10, 29, 0, 5))).toBe("三");
    expect(pickWord(words, new Date(2026, 10, 29, 23, 55))).toBe("三");
  });

  it("日付が変わると、並びの次の言葉になる", () => {
    expect(pickWord(words, new Date(2026, 10, 27))).toBe("一");
    expect(pickWord(words, new Date(2026, 10, 28))).toBe("二");
  });

  it("最後の言葉の次は、最初の言葉に戻る", () => {
    expect(pickWord(words, new Date(2026, 10, 29))).toBe("三");
    expect(pickWord(words, new Date(2026, 10, 30))).toBe("一");
  });

  it("月をまたいでも、続きの言葉になる", () => {
    expect(pickWord(words, new Date(2026, 11, 1))).toBe("二");
  });
});

describe("WORDS", () => {
  it("届ける言葉が、1つ以上ある", () => {
    expect(WORDS.length).toBeGreaterThan(0);
  });
});
