import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { apiMemoRepository } from "./apiMemoRepository";
import type { Memo } from "./types";
import { useMemoList } from "./useMemoList";

vi.mock("./apiMemoRepository", () => ({
  apiMemoRepository: { findAll: vi.fn(), findTrashed: async () => [] },
}));

const list = (title: string) => [{ id: "a", title }] as Memo[];

// 指定したミリ秒だけ遅れて届く返事
const reply = (ms: number, title: string) =>
  vi
    .mocked(apiMemoRepository.findAll)
    .mockImplementationOnce(
      () => new Promise((done) => setTimeout(done, ms, list(title))),
    );

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useMemoList", () => {
  it("読めるまでは、読めていないとわかる", async () => {
    reply(100, "日記");
    const { result: hook } = renderHook(() => useMemoList());
    expect(hook.current.isLoaded).toBe(false);

    act(() => void hook.current.reload());
    await act(() => vi.advanceTimersByTimeAsync(100));

    expect(hook.current.isLoaded).toBe(true);
    expect(hook.current.memos).toEqual(list("日記"));
  });

  it("先に聞いた返事が、あとから届いても、新しい一覧を上書きしない", async () => {
    reply(3_000, "古い");
    reply(100, "新しい");
    const { result: hook } = renderHook(() => useMemoList());
    act(() => void hook.current.reload());
    act(() => void hook.current.reload());
    await act(() => vi.advanceTimersByTimeAsync(3_000));

    expect(hook.current.memos).toEqual(list("新しい"));
  });

  it("返事が遅い所で何度聞き直しても、届いた順に出していく", async () => {
    reply(1_000, "1回目");
    reply(2_000, "2回目");
    const { result: hook } = renderHook(() => useMemoList());
    act(() => void hook.current.reload());
    act(() => void hook.current.reload());
    await act(() => vi.advanceTimersByTimeAsync(1_000));

    // 2回目を待っているあいだも、1回目で読めた分は出す
    expect(hook.current.memos).toEqual(list("1回目"));
  });

  it("保存した中身を入れたら、その前に聞いた返事では上書きしない", async () => {
    reply(100, "はじめ");
    reply(3_000, "保存する前");
    const { result: hook } = renderHook(() => useMemoList());
    act(() => void hook.current.reload());
    await act(() => vi.advanceTimersByTimeAsync(100));
    act(() => void hook.current.reload());
    act(() => hook.current.put(list("保存した")[0]));
    await act(() => vi.advanceTimersByTimeAsync(3_000));

    expect(hook.current.memos).toEqual(list("保存した"));
  });
});
