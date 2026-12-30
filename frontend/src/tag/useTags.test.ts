import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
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

  it("付けたら、作ったタグを聞き直す", async () => {
    const after: Tag[] = [tags[0], { ...tags[1], memoIds: ["m1"] }];
    const fetchMock = vi
      .fn()
      // 開いたとき・付ける(PUT)・聞き直す、の順に返す
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(after)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual(tags));

    await act(() => result.current.attach("t2", "m1"));

    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toMatch(/\/tags\/t2\/memos\/m1$/);
    expect(init.method).toBe("PUT");
    expect(result.current.tags).toEqual(after);
  });

  it("外したら、作ったタグを聞き直す", async () => {
    const after: Tag[] = [{ ...tags[0], memoIds: [] }, tags[1]];
    const fetchMock = vi
      .fn()
      // 開いたとき・外す(DELETE)・聞き直す、の順に返す
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(after)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual(tags));

    await act(() => result.current.detach("t1", "m1"));

    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toMatch(/\/tags\/t1\/memos\/m1$/);
    expect(init.method).toBe("DELETE");
    expect(result.current.tags).toEqual(after);
  });

  it("名前で付ける。無い名前なら、作ってから付ける", async () => {
    const made = { id: "t3", name: "読んだ本", color: null, theme: null };
    const after: Tag[] = [...tags, { ...made, memoIds: ["m1"] }];
    const fetchMock = vi
      .fn()
      // 開いたとき・作る(POST)・付ける(PUT)・聞き直す、の順に返す
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)))
      .mockResolvedValueOnce(new Response(JSON.stringify(made)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(after)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual(tags));

    await act(() => result.current.attachByName("読んだ本", "m1"));

    const [, created] = fetchMock.mock.calls[1];
    expect(created.method).toBe("POST");
    expect(JSON.parse(created.body)).toEqual({ name: "読んだ本" });
    // 作ったタグのidで付ける
    expect(fetchMock.mock.calls[2][0]).toMatch(/\/tags\/t3\/memos\/m1$/);
    expect(result.current.tags).toEqual(after);
  });

  // 同じ名前は、サーバが409で断る。だから先に、今あるタグから探す
  it("同じ名前のタグがあれば、作らずにそれを付ける", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual(tags));

    await act(() => result.current.attachByName("仕事", "m1"));

    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toMatch(/\/tags\/t2\/memos\/m1$/);
    expect(init.method).toBe("PUT");
  });

  // サーバのtagNameと同じ。全角の空白も、間の空白1つになる
  it("前後の空白を落とし、間の空白を1つにしてから探す", async () => {
    const book: Tag = {
      id: "t3",
      name: "読んだ 本",
      color: null,
      theme: null,
      memoIds: [],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([book])))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([book])));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual([book]));

    await act(() => result.current.attachByName("  読んだ\u3000本 ", "m1"));

    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toMatch(/\/tags\/t3\/memos\/m1$/);
    expect(init.method).toBe("PUT");
  });

  it("空白だけなら、何も送らない", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(tags)));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useTags());
    await waitFor(() => expect(result.current.tags).toEqual(tags));

    await act(() => result.current.attachByName(" \u3000 ", "m1"));

    // 開いたときに聞いた1回だけ
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
