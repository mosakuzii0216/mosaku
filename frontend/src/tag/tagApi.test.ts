import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchTags, type Tag } from "./tagApi";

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
