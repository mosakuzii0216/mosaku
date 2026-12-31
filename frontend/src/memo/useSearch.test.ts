import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Memo } from "./types";
import { useSearch } from "./useSearch";

const memos = [
  {
    id: "a",
    title: "冬の朝",
    contentText: "霜が降りた",
    updatedAt: "2026-12-28",
  },
  {
    id: "b",
    title: "読んだ本",
    contentText: "冬の話",
    updatedAt: "2026-12-30",
  },
  { id: "c", title: "Diary", contentText: null, updatedAt: "2026-12-29" },
] as Memo[];

function searchFor(query: string) {
  const { result: hook, rerender } = renderHook(({ list }) => useSearch(list), {
    initialProps: { list: memos },
  });
  act(() => hook.current.setQuery(query));
  return {
    hook,
    rerender,
    ids: () => hook.current.results.map(({ id }) => id),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useSearch", () => {
  it("タイトルと本文の両方から探して、書き換えたのが新しい順に並べる", () => {
    expect(searchFor("冬").ids()).toEqual(["b", "a"]);
  });

  it("大文字と小文字は区別しない。前後の空白も見ない", () => {
    expect(searchFor(" dIARY ").ids()).toEqual(["c"]);
  });

  it("空白だけなら、探していないことにする", () => {
    const { hook, ids } = searchFor("  ");

    expect(hook.current.isSearching).toBe(false);
    expect(ids()).toEqual([]);
  });

  it("探しているあいだに一覧が変わったら、結果も変わる", () => {
    const { rerender, ids } = searchFor("冬");
    rerender({ list: memos.filter((memo) => memo.id !== "b") });

    expect(ids()).toEqual(["a"]);
  });

  it("探した言葉を、サーバに送らない", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    searchFor("人に見られたくない言葉");

    expect(fetch).not.toHaveBeenCalled();
  });
});
