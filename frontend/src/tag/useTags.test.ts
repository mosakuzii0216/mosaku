import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useTags } from "./useTags";
import type { Tag } from "./tagApi";

const tags: Tag[] = [
  { id: "t1", name: "旅", color: null, theme: "mori", memoIds: ["m1"] },
  { id: "t2", name: "仕事", color: "ai", theme: null, memoIds: [] },
];

describe("useTags", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("開いたら、作ったタグを読む。読み終わるまでは空", async () => {
    const res = new Response(JSON.stringify(tags));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    const { result } = renderHook(() => useTags());

    expect(result.current.tags).toEqual([]);
    await waitFor(() => expect(result.current.tags).toEqual(tags));
  });

  // 読めなくても日記は書けるので、止めない。
  // 投げっぱなしにすると、テストの最後に Unhandled Rejection が出て落ちる
  it("つながらなくても投げずに、空のまま", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("offline"));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useTags());

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current.tags).toEqual([]);
  });
});
