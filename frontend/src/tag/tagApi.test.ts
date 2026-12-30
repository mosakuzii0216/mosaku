import { describe, it, expect, vi, afterEach } from "vitest";
import { attachTag, createTag, detachTag, fetchTags, type Tag } from "./tagApi";

const tags: Tag[] = [
  { id: "t1", name: "旅", color: null, theme: "mori", memoIds: ["m1"] },
  { id: "t2", name: "仕事", color: "ai", theme: null, memoIds: [] },
];

describe("fetchTags", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("作ったタグを、Cookieを付けて聞く", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(tags)));
    vi.stubGlobal("fetch", fetchMock);

    expect(await fetchTags()).toEqual(tags);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/tags$/);
    expect(init.credentials).toBe("include");
  });

  // NestJSは失敗しても中身(JSON)を返す。それをタグの一覧として渡さない
  it("サーバが500を返したら、投げる", async () => {
    const body = JSON.stringify({ statusCode: 500, message: "Internal" });
    const res = new Response(body, { status: 500 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    await expect(fetchTags()).rejects.toThrow("500");
  });
});

describe("createTag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("名前をJSONで送って作り、作ったタグを返す", async () => {
    // 作ったばかりのタグには、どの日記も付いていない。サーバはmemoIdsを返さない
    const made = { id: "t3", name: "読んだ本", color: null, theme: null };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(made), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await createTag("読んだ本")).toEqual(made);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/tags$/);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(init.credentials).toBe("include");
    expect(JSON.parse(init.body)).toEqual({ name: "読んだ本" });
  });

  // 同じ名前のタグがもうあると、サーバは409で断る
  it("サーバが409を返したら、投げる", async () => {
    const body = JSON.stringify({ statusCode: 409, message: "同じ名前" });
    const res = new Response(body, { status: 409 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    await expect(createTag("旅")).rejects.toThrow("409");
  });
});

describe("attachTag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("タグのidと日記のidを道に入れて、PUTで送る", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await attachTag("t1", "m1");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/tags\/t1\/memos\/m1$/);
    expect(init.method).toBe("PUT");
    expect(init.credentials).toBe("include");
  });

  // 自分のものではないタグや日記には付けられない(サーバが404で断る)
  it("サーバが404を返したら、投げる", async () => {
    const res = new Response(null, { status: 404 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    await expect(attachTag("t1", "m9")).rejects.toThrow("404");
  });
});

describe("detachTag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("タグのidと日記のidを道に入れて、DELETEで送る", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await detachTag("t1", "m1");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/tags\/t1\/memos\/m1$/);
    expect(init.method).toBe("DELETE");
    expect(init.credentials).toBe("include");
  });

  it("サーバが404を返したら、投げる", async () => {
    const res = new Response(null, { status: 404 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));

    await expect(detachTag("t1", "m9")).rejects.toThrow("404");
  });
});
