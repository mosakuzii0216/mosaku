import { describe, it, expect } from "vitest";
import { tagsOf } from "./tagsOf";
import type { Tag } from "./tagApi";

// 名前と、付いている日記のidだけ決めたタグ
const tag = (name: string, memoIds: string[]): Tag => ({
  id: name,
  name,
  color: null,
  theme: null,
  memoIds,
});

describe("tagsOf", () => {
  it("その日記に付いているタグだけを、作った順のまま返す", () => {
    const tags = [
      tag("旅", ["m1", "m2"]),
      tag("仕事", ["m2"]),
      tag("読書", ["m1"]),
    ];

    expect(tagsOf(tags, "m1").map((t) => t.name)).toEqual(["旅", "読書"]);
  });

  it("何も付いていない日記には、空を返す", () => {
    expect(tagsOf([tag("旅", ["m1"])], "m9")).toEqual([]);
  });

  it("白紙のページ(idがnull)には、空を返す", () => {
    expect(tagsOf([tag("旅", ["m1"])], null)).toEqual([]);
  });
});
