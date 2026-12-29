import { describe, it, expect } from "vitest";
import { endsOf } from "./words";

describe("endsOf", () => {
  it("文の終わりが、何字目かを返す", () => {
    expect(endsOf("朝だ。眠い！")).toEqual([2, 5]);
  });

  it("書きかけの文は、まだ数えない", () => {
    expect(endsOf("朝だ。まだ眠")).toEqual([2]);
  });

  it("「。」や改行が続いても、1つと数える", () => {
    expect(endsOf("朝だ。。\n\n眠い…！？")).toEqual([2, 9]);
  });

  it("先頭の改行は、文に数えない", () => {
    expect(endsOf("\n朝だ")).toEqual([]);
  });
});
