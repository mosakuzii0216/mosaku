import { describe, it, expect, vi, afterEach } from "vitest";
import { SaveError, apiMemoRepository } from "./apiMemoRepository";

const input = { id: "a", title: "タイトル", content: {} };
const update = { ...input, basedOn: "2026-12-30T00:00:00.000Z" };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// 返事が来ないままだと「保存中...」で止まって、次の保存も、別の日記へ移ることもできない
describe("返事が20秒来なければ、失敗にする", () => {
  it.each([
    ["新しい日記の保存", () => apiMemoRepository.create(input)],
    ["書き換えの保存", () => apiMemoRepository.update("a", update)],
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

describe("保存を断られたとき", () => {
  it("ほかの画面が先に書き換えていたら、今サーバにある日記も受け取る", async () => {
    const current = { id: "a", title: "スマホで書いた" };
    const fetch = vi.fn(async () =>
      Response.json({ memo: current }, { status: 409 }),
    );
    vi.stubGlobal("fetch", fetch);

    const error = await apiMemoRepository.update("a", update).catch((e) => e);

    expect(error).toBeInstanceOf(SaveError);
    expect(error).toMatchObject({ status: 409, current });
    // どの時点の中身を見て書いたかを、一緒に送っている
    expect(fetch).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ body: JSON.stringify(update) }),
    );
  });

  it("ゴミ箱に入っていたら、404とわかる", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));

    await expect(apiMemoRepository.update("a", update)).rejects.toMatchObject({
      status: 404,
    });
  });

  it("サーバが受け取れない長さなら、送らずに断る", async () => {
    const fetch = vi.fn(async () => Response.json({ id: "a" }));
    vi.stubGlobal("fetch", fetch);
    const long = { ...input, content: "あ".repeat(350_000) };

    await expect(apiMemoRepository.create(long)).rejects.toMatchObject({
      status: 413,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
