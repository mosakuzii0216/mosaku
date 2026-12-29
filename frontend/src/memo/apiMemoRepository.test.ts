import { describe, it, expect, vi, afterEach } from "vitest";
import { apiMemoRepository } from "./apiMemoRepository";

const input = { title: "タイトル", content: {} };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// 返事が来ないままだと「保存中...」で止まって、次の保存も、別の日記へ移ることもできない
// Night36-1のStep 1で .skip を外す
describe.skip("返事が20秒来なければ、失敗にする", () => {
  it.each([
    ["新しい日記の保存", () => apiMemoRepository.create(input)],
    ["書き換えの保存", () => apiMemoRepository.update("a", input)],
    ["一覧", () => apiMemoRepository.findAll()],
    ["ゴミ箱", () => apiMemoRepository.findTrashed()],
  ])("%s", (_name, call) => {
    // ずっと返事をしないサーバ
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetch);
    const signal = new AbortController().signal;
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(signal);

    void call();

    expect(timeout).toHaveBeenCalledWith(20_000);
    expect(fetch).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ signal }),
    );
  });
});
