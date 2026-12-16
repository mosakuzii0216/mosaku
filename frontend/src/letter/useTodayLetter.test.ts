import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useTodayLetter } from "./useTodayLetter";
import type { Letter } from "./letterApi";

const letter: Letter = {
  id: "santoka-1020",
  monthDay: "10-20",
  title: "歩かない日はさみしい",
  author: "種田山頭火",
  work: "行乞記",
  dateLine: "十月廿日　晴、曇、雨、そして晴",
  body: ["歩かない日はさみしい、……"],
};

describe("useTodayLetter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("今日の手紙を、Cookieを付けて聞く。聞いている途中はundefined", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ letter })));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useTodayLetter());

    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current).toEqual(letter));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/letters\/today$/);
    expect(init.credentials).toBe("include");
  });

  it("手紙が無い日は、nullになる", async () => {
    const body = JSON.stringify({ letter: null });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body)));

    const { result } = renderHook(() => useTodayLetter());

    await waitFor(() => expect(result.current).toBeNull());
  });

  it("サーバが500を返したら、手紙が無い日と同じくnullになる", async () => {
    const res = new Response("", { status: 500 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    const { result } = renderHook(() => useTodayLetter());

    await waitFor(() => expect(result.current).toBeNull());
  });

  it("つながらなくても、手紙が無い日と同じくnullになる", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

    const { result } = renderHook(() => useTodayLetter());

    await waitFor(() => expect(result.current).toBeNull());
  });
});
