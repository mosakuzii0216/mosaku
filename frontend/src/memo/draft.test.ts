import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiMemoRepository } from "./apiMemoRepository";
import { clearDrafts, findDraft, writeDraft } from "./draft";
import type { Memo } from "./types";

const text = (value: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: value }] }],
});

const draftOf = (id: string, value: string) => ({
  opened: { id, updatedAt: null, known: [] },
  title: "日記",
  content: text(value),
});

// サーバにある日記
const memoOf = (id: string, value: string) =>
  ({ id, title: "日記", content: text(value) }) as Memo;

const findAll = vi.spyOn(apiMemoRepository, "findAll");

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("mosaku-theme", "mori");
  findAll.mockReset().mockResolvedValue([]);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("findDraft", () => {
  it("書きかけが無ければ、サーバに聞かない", async () => {
    await expect(findDraft()).resolves.toBeUndefined();

    expect(findAll).not.toHaveBeenCalled();
  });

  it("保存できていない書きかけがあれば返す", async () => {
    const draft = draftOf("a", "電波が無い所で書いた");
    writeDraft(draft);
    findAll.mockResolvedValue([memoOf("a", "その前の中身")]);

    await expect(findDraft()).resolves.toEqual(draft);
  });

  it("閉じる間際に保存が届いていたら、片付けて何も返さない", async () => {
    writeDraft(draftOf("a", "閉じる間際に書いた"));
    findAll.mockResolvedValue([memoOf("a", "閉じる間際に書いた")]);
    await expect(findDraft()).resolves.toBeUndefined();

    // 片付けたので、次に開いたときは聞きもしない
    findAll.mockClear();
    await findDraft();
    expect(findAll).not.toHaveBeenCalled();
  });

  it("サーバとくらべられなければ、書きかけを返す", async () => {
    writeDraft(draftOf("a", "書きかけ"));
    findAll.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(findDraft()).resolves.toEqual(draftOf("a", "書きかけ"));
  });

  it("返事が来なければ、5秒で諦めて書きかけを返す", async () => {
    vi.useFakeTimers();
    writeDraft(draftOf("a", "書きかけ"));
    findAll.mockReturnValue(new Promise(() => {}));
    const found = findDraft();
    await vi.advanceTimersByTimeAsync(5_000);

    await expect(found).resolves.toEqual(draftOf("a", "書きかけ"));
  });

  it("壊れて読めない書きかけは、無かったことにする", async () => {
    writeDraft(draftOf("a", "書きかけ"));
    const key = Object.keys(localStorage).find((k) => k !== "mosaku-theme")!;
    localStorage.setItem(key, "{こわれた");

    await expect(findDraft()).resolves.toBeUndefined();
  });
});

describe("clearDrafts", () => {
  it("書きかけを全部消す。テーマは消さない", async () => {
    writeDraft(draftOf("a", "1つめ"));
    writeDraft(draftOf("b", "2つめ"));

    clearDrafts();

    expect(Object.keys(localStorage)).toEqual(["mosaku-theme"]);
  });
});

describe("writeDraft", () => {
  it("端末がいっぱいで残せなくても、書くのは止めない", () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("full", "QuotaExceededError");
      });

    expect(() => writeDraft(draftOf("a", "書きかけ"))).not.toThrow();
    setItem.mockRestore();
  });
});
