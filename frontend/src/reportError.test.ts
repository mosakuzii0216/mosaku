import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// 何を送ったかを覚えているので、テストのたびに読み込み直す
let report: typeof import("./reportError");
const fetch = vi.fn(async () => new Response(null, { status: 204 }));

// サーバに送った文
const sent = () =>
  (fetch.mock.calls as unknown as [string, RequestInit][]).map(
    ([, init]) =>
      (JSON.parse(init.body as string) as { message: string }).message,
  );

const errorOf = (message: string, stack = "") =>
  Object.assign(new TypeError(message), { stack });

beforeEach(async () => {
  vi.resetModules();
  fetch.mockClear();
  vi.stubGlobal("fetch", fetch);
  report = await import("./reportError");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("reportError", () => {
  it("エラーの名前と文と、起きた場所を送る", () => {
    report.reportError(
      errorOf(
        "x is null",
        "TypeError: x is null\n    at save (https://mosaku.jp/assets/index-a.js:1:23)\n    at onClick (https://mosaku.jp/assets/index-a.js:4:56)",
      ),
    );

    expect(sent()).toEqual([
      "TypeError: x is null at save (https://mosaku.jp/assets/index-a.js:1:23) at onClick (https://mosaku.jp/assets/index-a.js:4:56)",
    ]);
  });

  it("誰の画面かがわかるCookieは付けない", () => {
    report.reportError(errorOf("x is null"));

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/client-errors"),
      expect.objectContaining({ credentials: "omit" }),
    );
  });

  it.each([
    ["日記の文", 'Invalid content for node paragraph: <"今日はつらかった">'],
    ["英語の日記", `Unexpected token 'I', "I was so sad" is not valid JSON`],
    ["引用符の無い日本語", "読めない形です: 今日はつらかった"],
    ["起きた場所に混ざった文", "x is null"],
  ])("%sは伏せる", (_name, message) => {
    report.reportError(
      errorOf(message, `Error: 今日はつらかった "I was so sad"\n at a.js:1:2`),
    );

    expect(sent()[0]).not.toMatch(/つらかった|sad/);
    expect(sent()[0]).toContain("a.js:1:2");
  });

  it("同じエラーは1回だけ、違うエラーも5つまでしか送らない", () => {
    for (let i = 0; i < 3; i += 1) report.reportError(errorOf("同じ"));
    for (let i = 0; i < 9; i += 1) report.reportError(errorOf(`error ${i}`));

    expect(fetch).toHaveBeenCalledTimes(5);
  });

  it.each([
    ["Chromeでつながらない", new TypeError("Failed to fetch")],
    ["Safariでつながらない", new TypeError("Load failed")],
    [
      "Firefoxでつながらない",
      new TypeError("NetworkError when attempting to fetch resource."),
    ],
    ["返事が遅い", new DOMException("signal timed out", "TimeoutError")],
    ["途中でやめた", new DOMException("aborted", "AbortError")],
    [
      "ブラウザの拡張機能",
      errorOf("x is null", "at a (chrome-extension://abc/a.js:1:2)"),
    ],
    ["エラーではないもの", "文字だけ"],
  ])("%sときは送らない", (_name, error) => {
    report.reportError(error);

    expect(fetch).not.toHaveBeenCalled();
  });

  it("送るのに失敗しても、また新しいエラーにしない", async () => {
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    report.reportError(errorOf("x is null"));
    await Promise.resolve();

    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe("watchErrors", () => {
  it("どこでも受け止められなかったエラーを送る", () => {
    report.watchErrors();
    window.dispatchEvent(
      Object.assign(new Event("error"), { error: errorOf("one") }),
    );
    window.dispatchEvent(
      Object.assign(new Event("unhandledrejection"), {
        reason: errorOf("two"),
      }),
    );

    expect(sent()).toEqual(["TypeError: one", "TypeError: two"]);
  });
});
