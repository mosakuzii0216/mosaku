import { describe, it, expect } from "vitest";
import { neighbors } from "./neighbors";
import type { Memo } from "./types";

// 書いた日時だけを決めた日記。ほかの欄は、このテストでは使わない
function diary(id: string, createdAt: string): Memo {
  return {
    id,
    title: id,
    content: null,
    createdAt,
    updatedAt: createdAt,
    trashedAt: null,
    pinnedAt: null,
    contentText: null,
  };
}

const day1 = diary("1日", "2026-12-01T12:00:00.000Z");
const day3 = diary("3日", "2026-12-03T12:00:00.000Z");
const day5 = diary("5日", "2026-12-05T12:00:00.000Z");
// 一覧は書き換えた順(updatedAt)で届く。書いた順とは限らない
const memos = [day3, day5, day1];

describe("neighbors", () => {
  it("書いた日の順で、開いている日記の前と次を返す", () => {
    expect(neighbors(memos, "3日")).toEqual({ prev: day1, next: day5 });
  });

  it("いちばん古い日記には、前が無い", () => {
    expect(neighbors(memos, "1日")).toEqual({ prev: undefined, next: day3 });
  });

  it("いちばん新しい日記には、次が無い", () => {
    expect(neighbors(memos, "5日")).toEqual({ prev: day3, next: undefined });
  });

  it("新しく書いているときは、いちばん新しい日記が前になる", () => {
    expect(neighbors(memos, null)).toEqual({ prev: day5, next: undefined });
  });

  it("保存したばかりで一覧にまだ無い日記も、いちばん新しい日記の次にいる", () => {
    expect(neighbors(memos, "6日")).toEqual({ prev: day5, next: undefined });
  });

  it("日記がひとつも無ければ、前も次も無い", () => {
    expect(neighbors([], null)).toEqual({ prev: undefined, next: undefined });
  });

  it("渡された一覧の並びは変えない", () => {
    neighbors(memos, "3日");

    expect(memos).toEqual([day3, day5, day1]);
  });
});
