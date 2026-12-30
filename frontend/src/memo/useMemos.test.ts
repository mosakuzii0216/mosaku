import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { apiMemoRepository } from "./apiMemoRepository";
import type { Memo } from "./types";
import { useMemos } from "./useMemos";

type Input = { title: string; content: unknown };

// サーバの代わり。電波を切る(online)・返事を遅らせる(delay)を、テストから変える
const server = vi.hoisted(() => ({
  memos: [] as Memo[],
  online: true,
  delay: 0,
  // 保存を送った回数。電波が無くて届かなかった分も数える
  sent: 0,
  // 一覧を読むときだけ、返事を遅らせる
  readDelay: 0,
}));

vi.mock("./apiMemoRepository", () => {
  const wait = async (ms: number) => {
    if (ms) await new Promise((r) => setTimeout(r, ms));
    if (!server.online) throw new TypeError("Failed to fetch");
  };
  const send = async () => {
    server.sent += 1;
    await wait(server.delay);
  };
  // 読んだときの中身を、遅れて返す
  const read = async <T>(result: T) => {
    await wait(server.readDelay);
    return result;
  };
  return {
    apiMemoRepository: {
      async create(input: Input) {
        await send();
        const memo = memoOf(`new${server.memos.length}`, "", input);
        server.memos = [memo, ...server.memos];
        return memo;
      },
      // 本物と同じで、届いた中身で丸ごと書き換える。ゴミ箱に入れた日記なら404
      async update(id: string, input: Input) {
        await send();
        const memo = server.memos.find((m) => m.id === id);
        if (!memo) throw new Error("update failed: 404");
        const saved = { ...memo, ...input, updatedAt: now() };
        server.memos = server.memos.map((m) => (m.id === id ? saved : m));
        return saved;
      },
      async remove(id: string) {
        server.memos = server.memos.filter((m) => m.id !== id);
      },
      findAll: () => read(server.memos),
      findTrashed: () => read([]),
    },
  };
});

function memoOf(id: string, text: string, input?: Input): Memo {
  const paragraph = { type: "paragraph", content: [{ type: "text", text }] };
  return {
    id,
    title: id,
    content: { type: "doc", content: [paragraph] },
    createdAt: "2026-12-29T00:00:00Z",
    updatedAt: "2026-12-29T00:00:00Z",
    trashedAt: null,
    pinnedAt: null,
    contentText: text,
    ...input,
  };
}

const now = () => new Date().toISOString();

// もう1台の画面で、日記を書き換える
function writeElsewhere(id: string, text: string) {
  server.memos = server.memos.map((memo) =>
    memo.id === id ? { ...memoOf(id, text), updatedAt: now() } : memo,
  );
}

// ほかのアプリから、この画面に戻ってくる
async function comeBack() {
  window.dispatchEvent(new Event("focus"));
  await pass(200);
}

// サーバにある日記の中身。書いた字が入っているかを見る
const saved = () => JSON.stringify(server.memos.map((memo) => memo.content));

// 時計を進める。画面はactの終わりにまとめて描き直されるので、0.1秒ずつ進めて本物に近づける
async function pass(ms: number) {
  for (let rest = ms; rest >= 0; rest -= 100) {
    await act(() => vi.advanceTimersByTimeAsync(Math.min(rest, 100)));
  }
}

// 日記Aと日記Bがあって、日記Aを開いたところから始める
async function openA() {
  const editor = new Editor({ extensions: [StarterKit] });
  const { result: hook } = renderHook(() => useMemos(editor));
  await pass(0);
  const [a, b] = hook.current.memos;
  const press = async (action: () => unknown) => {
    act(() => void action());
    await pass(0);
  };
  await press(() => hook.current.open(a));
  return {
    editor,
    hook,
    press,
    // 本文の頭に書き足す
    write: (text: string) =>
      act(() => void editor.commands.insertContentAt(1, text)),
    pressA: () => press(() => hook.current.open(a)),
    pressB: () => press(() => hook.current.open(b)),
    pressNew: () => press(() => hook.current.startNew()),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  server.memos = [memoOf("a", "Aの本文"), memoOf("b", "Bの本文")];
  server.online = true;
  server.delay = 0;
  server.sent = 0;
  server.readDelay = 0;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("保存できなかったとき", () => {
  it("電波が戻ったら、書き足さなくても保存し直す", async () => {
    const { write, hook } = await openA();
    server.online = false;
    write("地下鉄で書いた。");
    await pass(1500);
    expect(saved()).not.toContain("地下鉄で書いた");

    server.online = true;
    await pass(10_000);

    expect(saved()).toContain("地下鉄で書いた");
    expect(hook.current.status).toBe("更新しました");
  });

  it("保存し直すのは10秒おき。続けて何度も送らない", async () => {
    const { write } = await openA();
    server.online = false;
    write("地下鉄で書いた。");
    await pass(1500);
    expect(server.sent).toBe(1);

    await pass(9_000);
    expect(server.sent).toBe(1);

    await pass(1_000);
    expect(server.sent).toBe(2);
  });

  it("10秒たつ前に画面が隠れたら、すぐ保存し直す", async () => {
    const { write } = await openA();
    server.online = false;
    write("地下鉄で書いた。");
    await pass(1500);

    server.online = true;
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await pass(0);

    expect(saved()).toContain("地下鉄で書いた");
  });
});

describe("別の日記へ移るとき", () => {
  it("書いた分を保存してから移る", async () => {
    const { write, pressB, editor } = await openA();
    write("書いてすぐ移る。");
    await pressB();

    expect(saved()).toContain("書いてすぐ移る");
    expect(editor.getText()).toBe("Bの本文");

    // 移り終わったら、いつもどおり1.5秒待ってから保存する
    write("Bにも書く。");
    await pass(1_400);
    expect(saved()).not.toContain("Bにも書く");
    await pass(100);
    expect(saved()).toContain("Bにも書く");
  });

  it("電波が無ければ、移ってよいか聞く。やめれば、書いた分は残る", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { write, pressB, editor, hook } = await openA();
    server.online = false;
    write("電波が無い所で書いた。");
    await pressB();

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(hook.current.editingId).toBe("a");
    expect(editor.getText()).toContain("電波が無い所で書いた");

    // 電波が戻ったら保存する。移るのはやめたので、日記Aのまま
    server.online = true;
    await pass(10_000);
    expect(saved()).toContain("電波が無い所で書いた");
    expect(hook.current.editingId).toBe("a");
  });

  it("電波が無くても、移ると答えたら移る", async () => {
    const confirm = vi.fn(() => true);
    vi.stubGlobal("confirm", confirm);
    const { write, pressB, editor, hook } = await openA();
    server.online = false;
    write("あきらめた分。");
    await pressB();

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(hook.current.editingId).toBe("b");
    expect(editor.getText()).toBe("Bの本文");

    // あきらめた分が、あとから日記Bに入ったりしない
    server.online = true;
    await pass(10_000);
    expect(saved()).not.toContain("あきらめた分");
  });

  it("保存の途中に書き足した分も、保存してから移る", async () => {
    const { write, pressB, editor } = await openA();
    server.delay = 500;
    write("はじめの分。");
    await pass(1500);
    // 1回目の保存の返事は、まだ来ていない
    write("書き足した分。");
    await pressB();
    await pass(2_000);

    expect(saved()).toContain("書き足した分。はじめの分。");
    expect(editor.getText()).toBe("Bの本文");
  });

  it("押してから移るまでに書いた分も、保存してから移る", async () => {
    const { write, pressB, editor } = await openA();
    server.delay = 500;
    write("はじめの分。");
    await pressB();
    await pass(300);
    write("待つあいだの分。");
    await pass(2_000);

    expect(saved()).toContain("待つあいだの分。はじめの分。");
    expect(editor.getText()).toBe("Bの本文");
  });

  it("新しい日記の保存の途中に、別の日記を開いて「新規」を押しても、次の日記は別に保存する", async () => {
    const { write, pressB, pressNew, hook } = await openA();
    await pressNew();
    server.delay = 500;
    write("1つ目。");
    await pass(1500);
    await pressB();
    await pressNew();
    await pass(2_000);
    expect(hook.current.editingId).toBeNull();

    write("2つ目。");
    await pass(3_000);

    expect(saved()).toContain("1つ目");
    expect(saved()).toContain("2つ目");
  });

  it("書いてすぐ、一覧から同じ日記を押しても、書いた分は残る", async () => {
    const { write, pressA, editor } = await openA();
    write("書いた分。");
    await pressA();
    await pass(3_000);

    expect(editor.getText()).toContain("書いた分");
    expect(saved()).toContain("書いた分");
  });

  it("白紙に書いて全部消したあとも、移れる", async () => {
    const { write, pressNew, pressB, editor } = await openA();
    await pressNew();
    write("書いて消す。");
    act(() => void editor.commands.clearContent(true));
    await pressB();

    expect(editor.getText()).toBe("Bの本文");
    // 空の日記は作らない
    expect(server.memos).toHaveLength(2);
  });

  it("「新規」は、白紙に移り終わってから次へ進む", async () => {
    const { write, press, hook, editor } = await openA();
    server.delay = 500;
    write("書いた分。");
    // App.tsxは、このあとで本文にカーソルを置く
    const next = vi.fn(() => editor.getText());
    await press(() => hook.current.startNew().then(next));
    expect(next).not.toHaveBeenCalled();

    await pass(2_000);
    expect(next).toHaveReturnedWith("");
  });

  it("書いてすぐゴミ箱に入れたら、保存を待たずに白紙に移る", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { write, press, hook, editor } = await openA();
    write("書いた分。");
    await press(() => hook.current.remove(hook.current.memos[0]));
    await pass(3_000);

    expect(confirm).not.toHaveBeenCalled();
    expect(editor.getText()).toBe("");
    expect(hook.current.status).toBe("ゴミ箱に移動しました");
  });
});

// 日記を差し替えた記録が「元に戻す」に残ると、⌘Zで前の日記の本文が戻ってきて、そのまま自動で保存される
describe("⌘Z(元に戻す)", () => {
  const undo = (editor: Editor) => act(() => void editor.commands.undo());

  it("開いてすぐ押しても、本文は消えない", async () => {
    const { editor } = await openA();
    undo(editor);
    await pass(3_000);

    expect(editor.getText()).toBe("Aの本文");
    expect(saved()).toContain("Aの本文");
  });

  it("別の日記を開いてから押しても、前の日記の本文にならない", async () => {
    const { editor, write, pressB } = await openA();
    write("書き足し。");
    await pass(3_000);
    await pressB();
    undo(editor);
    await pass(3_000);

    expect(editor.getText()).toBe("Bの本文");
    expect(saved()).toContain("Bの本文");
  });

  it("前の日記を全部消して書き直していても、押して戻るのは今の日記だけ", async () => {
    const { editor, pressB } = await openA();
    act(() => void editor.chain().selectAll().deleteSelection().run());
    act(() => void editor.commands.insertContent("書き直した"));
    await pass(3_000);
    await pressB();
    for (let i = 0; i < 5; i += 1) undo(editor);

    expect(editor.getText()).toBe("Bの本文");
  });

  it("新規のあとに押しても、白紙のまま。前の日記の写しはできない", async () => {
    const { editor, write, pressNew } = await openA();
    write("書き足し。");
    await pass(3_000);
    await pressNew();
    undo(editor);
    await pass(3_000);

    expect(editor.getText()).toBe("");
    expect(server.memos).toHaveLength(2);
  });

  it("今の日記で書いた分は、戻すのもやり直すのもできる", async () => {
    const { editor, write, pressB } = await openA();
    await pressB();
    write("足した。");
    undo(editor);
    expect(editor.getText()).toBe("Bの本文");

    act(() => void editor.commands.redo());
    expect(editor.getText()).toBe("足した。Bの本文");
  });
});

describe("画面に戻ってきたとき", () => {
  it("もう1台で書いた分が、開いている日記にも一覧にも出る", async () => {
    const { editor, hook } = await openA();
    writeElsewhere("a", "スマホで書いた");
    await comeBack();

    expect(editor.getText()).toBe("スマホで書いた");
    expect(hook.current.memos[0].contentText).toBe("スマホで書いた");
    expect(hook.current.status).toBe("ほかの画面で書いた分を読み込みました");
    // 読み込んだだけなので、保存は送らない
    await pass(3_000);
    expect(server.sent).toBe(0);
  });

  it("書きかけがあれば、差し替えない", async () => {
    const { editor, write } = await openA();
    write("書きかけ。");
    writeElsewhere("a", "スマホで書いた");
    await comeBack();

    expect(editor.getText()).toBe("書きかけ。Aの本文");
  });

  it("読み直しているあいだに書き始めたら、差し替えない", async () => {
    const { editor, write } = await openA();
    writeElsewhere("a", "スマホで書いた");
    server.readDelay = 500;
    await comeBack();
    write("書き始めた。");
    await pass(1_000);

    expect(editor.getText()).toBe("書き始めた。Aの本文");
  });

  it("読み直しているあいだに保存が終わっていたら、古い返事で差し替えない", async () => {
    const { editor, write } = await openA();
    server.readDelay = 8_000;
    await comeBack();
    // 書いた分の保存は先に終わって、読み直しの古い返事が、あとから届く
    server.readDelay = 0;
    write("書いて保存した。");
    await pass(10_000);

    expect(editor.getText()).toBe("書いて保存した。Aの本文");
    expect(saved()).toContain("書いて保存した");
  });

  it("もう1台でゴミ箱に入れていたら、白紙にして知らせる", async () => {
    const { editor, hook } = await openA();
    server.memos = server.memos.filter((memo) => memo.id !== "a");
    await comeBack();

    expect(editor.getText()).toBe("");
    expect(hook.current.editingId).toBeNull();
    expect(hook.current.status).toBe(
      "開いていた日記は、ほかの画面でゴミ箱に入りました",
    );
  });

  it("変わっていなければ、カーソルも動かさない", async () => {
    const { editor } = await openA();
    editor.commands.setTextSelection(3);
    await comeBack();

    expect(editor.state.selection.from).toBe(3);
  });

  it("白紙に書いているときは、一覧だけ新しくする", async () => {
    const { editor, hook, pressNew } = await openA();
    await pressNew();
    writeElsewhere("a", "スマホで書いた");
    await comeBack();

    expect(editor.getText()).toBe("");
    expect(hook.current.memos[0].contentText).toBe("スマホで書いた");
  });

  it("読み直せなくても、開いている日記も一覧もそのまま", async () => {
    const { editor, hook } = await openA();
    server.online = false;
    await comeBack();

    expect(editor.getText()).toBe("Aの本文");
    expect(hook.current.memos).toHaveLength(2);
    expect(hook.current.status).toBe("");
  });

  it("タブを替えて合図が2つ続けて来ても、読み直すのは1回", async () => {
    await openA();
    const read = vi.spyOn(apiMemoRepository, "findAll");
    document.dispatchEvent(new Event("visibilitychange"));
    await comeBack();

    expect(read).toHaveBeenCalledTimes(1);
  });
});

describe("はじめの読み込みに失敗したとき", () => {
  // 電波が無い所で開く
  async function openOffline() {
    server.online = false;
    const editor = new Editor({ extensions: [StarterKit] });
    const { result: hook } = renderHook(() => useMemos(editor));
    await pass(0);
    return { editor, hook };
  }

  it("「日記が無い」と見分けられるようにして、知らせる", async () => {
    const { hook } = await openOffline();

    expect(hook.current.isLoaded).toBe(false);
    expect(hook.current.status).toBe(
      "日記を読み込めていません。10秒おきに試します",
    );
  });

  it("電波が戻ったら、10秒以内に一覧が出て、知らせは消える", async () => {
    const { hook } = await openOffline();
    server.online = true;
    await pass(10_000);

    expect(hook.current.memos).toHaveLength(2);
    expect(hook.current.isLoaded).toBe(true);
    expect(hook.current.status).toBe("");
  });

  it("読み込めたら、もう試さない", async () => {
    await openOffline();
    server.online = true;
    await pass(10_000);
    const read = vi.spyOn(apiMemoRepository, "findAll");
    await pass(60_000);

    expect(read).not.toHaveBeenCalled();
  });
});
