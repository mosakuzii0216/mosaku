import { useEffect, useEffectEvent, useState } from "react";
import type { Editor } from "@tiptap/react";
import { EditorState } from "@tiptap/pm/state";
import { apiMemoRepository } from "./apiMemoRepository";
import type { Memo } from "./types";
import { useAutoSave } from "./useAutoSave";
import { useMemoList } from "./useMemoList";

const LEAVE_MESSAGE =
  "まだ保存できていません。このまま移ると、書いた分は消えます。移りますか？";
const LOAD_FAILED = "日記を読み込めていません。10秒おきに試します";

export function useMemos(editor: Editor | null) {
  const { memos, trashed, isLoaded, reload } = useMemoList();
  const [title, setTitle] = useState("");
  // 開いている日記。最後にサーバで見たときの中身のまま持っておく。白紙ならnull
  const [opened, setOpened] = useState<Memo | null>(null);
  const editingId = opened ? opened.id : null;
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState(0);
  const [failed, setFailed] = useState(false);
  // 別の日記へ移るところなら入る。書いた分が全部保存されたら、doneを呼ぶ
  const [leaving, setLeaving] = useState<{ done: () => void } | null>(null);

  // 本文を書き換えるたびに数える
  useEffect(() => {
    if (!editor) return;
    const count = () => setChanges((n) => n + 1);
    editor.on("update", count);
    return () => {
      editor.off("update", count);
    };
  }, [editor]);

  // タイトルを書き換えたときも数える
  const changeTitle = (value: string) => {
    setTitle(value);
    setChanges((n) => n + 1);
  };

  // 画面の中身を差し替える。nullなら白紙。差し替えは、書き換えに数えない
  const show = (memo: Memo | null) => {
    setChanges(0);
    setFailed(false);
    setOpened(memo);
    setTitle(memo ? memo.title : "");
    const content = memo ? (memo.content as never) : "<p></p>";
    editor?.commands.setContent(content, { emitUpdate: false });
    if (editor) {
      // ⌘Zで前の日記の本文に戻らないように、「元に戻す」の記録は捨てる
      const { doc, plugins } = editor.state;
      editor.view.updateState(EditorState.create({ doc, plugins }));
    }
    setStatus("");
  };

  // 書いた分が残っていれば、全部保存されるのを待ってから移る
  const moveTo = async (memo: Memo | null) => {
    if (changes > 0 || saving) {
      await new Promise<void>((done) => setLeaving({ done }));
      setLeaving(null);
    }
    show(memo);
  };

  // 書いた分が全部保存されたら、待っているmoveToを先へ進める
  useEffect(() => {
    if (leaving && changes === 0 && !saving) leaving.done();
  }, [leaving, changes, saving]);

  const startNew = () => moveTo(null);

  const open = async (memo: Memo) => {
    // もう開いている日記なら何もしない。一覧が持っているのは、書く前の中身なので
    if (memo.id !== editingId) await moveTo(memo);
  };

  // 読み直した一覧に、開いている日記の新しい中身があれば、差し替える
  // beforeは、読み直しを始めたときに開いていた日記
  const catchUp = useEffectEvent((active: Memo[], before: Memo | null) => {
    // 読んでいるあいだに保存したり、別の日記へ移ったりしていたら、届いた一覧の方が古い
    if (!editor || !opened || opened !== before) return;
    // 書きかけがあれば、差し替えない
    if (changes > 0 || saving) return;
    const latest = active.find((memo) => memo.id === opened.id);
    if (latest?.updatedAt === opened.updatedAt) return;
    // 差し替えるとカーソルが頭に戻るので、本文を触っていた人は、終わりから書けるようにする
    const wasWriting = editor.isFocused;
    show(latest ?? null);
    if (wasWriting) editor.commands.focus("end");
    setStatus(
      latest
        ? "ほかの画面で書いた分を読み込みました"
        : "開いていた日記は、ほかの画面でゴミ箱に入りました",
    );
  });

  const refresh = useEffectEvent(async () => {
    try {
      catchUp(await reload(), opened);
      setStatus((now) => (now === LOAD_FAILED ? "" : now));
    } catch {
      // 一度読めていれば、今ある一覧のまま使える
      if (!isLoaded) setStatus(LOAD_FAILED);
    }
  });

  // 開いたら読み込む。つながらなければ、読めるまで10秒おきに試す
  useEffect(() => {
    if (isLoaded) return;
    void refresh();
    const timer = setInterval(() => void refresh(), 10_000);
    return () => clearInterval(timer);
  }, [isLoaded]);

  // ほかのアプリやタブから戻ってきたら、読み直す
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const comeBack = () => {
      if (document.visibilityState !== "visible") return;
      // タブを替えると、2つの合図が続けて来る。まとめて1回にする
      clearTimeout(timer);
      timer = setTimeout(() => void refresh(), 100);
    };
    document.addEventListener("visibilitychange", comeBack);
    window.addEventListener("focus", comeBack);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", comeBack);
      window.removeEventListener("focus", comeBack);
    };
  }, []);

  const save = async () => {
    // 保存中にもう一度呼ばれても無視する(連打で新規作成が2回走るのを防ぐ)
    if (!editor || saving) return;
    // 何も書いていない新しいメモは作らない
    if (!opened && title.trim() === "" && editor.isEmpty) {
      setChanges(0);
      return;
    }
    setSaving(true);
    setStatus("保存中...");
    // ここまでの書き換えは、この保存に入る。保存中に書いた分は、また数える
    setChanges(0);
    try {
      const input = { title, content: editor.getJSON() };
      const memo = opened
        ? await apiMemoRepository.update(opened.id, input)
        : await apiMemoRepository.create(input);
      // 保存の間に別のメモを開いていたら、そちらのままにする
      setOpened((current) => (current === opened ? memo : current));
      setStatus(opened ? "更新しました" : "保存しました");
      await reload();
      setFailed(false);
    } catch {
      setFailed(true);
      setStatus("保存できていません。10秒おきに試します");
      // 移るところなら聞く。「OK」なら、書いた分は諦めて移る
      if (leaving && window.confirm(LEAVE_MESSAGE)) return;
      if (leaving) setLeaving(null);
      // 送れなかった分を、まだ保存していない書き換えに戻す
      setChanges((n) => n + 1);
    } finally {
      setSaving(false);
    }
  };

  // 書き換えが止まって1.5秒たったら、自動で保存する。失敗したあとは10秒待つ
  // 別の日記へ移るところなら、待たずに保存する
  const wait = leaving ? 0 : failed ? 10_000 : 1500;
  useAutoSave(changes, saving, save, wait);

  const remove = async (memo: Memo) => {
    setStatus("削除中...");
    try {
      await apiMemoRepository.remove(memo.id);
      // ゴミ箱に入れた日記には、もう保存できない。待たずに白紙にする
      if (editingId === memo.id) show(null);
      setStatus("ゴミ箱に移動しました");
      await reload();
    } catch (e) {
      setStatus(`失敗: ${String(e)}`);
    }
  };

  const restore = async (memo: Memo) => {
    setStatus("復元中...");
    try {
      await apiMemoRepository.restore(memo.id);
      setStatus("復元しました");
      await reload();
    } catch (e) {
      setStatus(`失敗: ${String(e)}`);
    }
  };

  const purge = async (memo: Memo) => {
    // ここだけは戻せないので確認する
    if (!window.confirm(`「${memo.title}」を完全に削除しますか？`)) return;
    setStatus("削除中...");
    try {
      await apiMemoRepository.purge(memo.id);
      setStatus("完全に削除しました");
      await reload();
    } catch (e) {
      setStatus(`失敗: ${String(e)}`);
    }
  };

  // ピン留めしていれば外す。していなければ留める。
  const togglePin = async (memo: Memo) => {
    try {
      if (memo.pinnedAt !== null) {
        await apiMemoRepository.unpin(memo.id);
      } else {
        await apiMemoRepository.pin(memo.id);
      }
      // 並べ直すのはサーバ。新しい並びをもらい直す。
      await reload();
    } catch (e) {
      setStatus(`失敗: ${String(e)}`);
    }
  };

  return {
    memos,
    trashed,
    isLoaded,
    title,
    changeTitle,
    editingId,
    status,
    saving,
    startNew,
    open,
    save,
    remove,
    restore,
    purge,
    togglePin,
  };
}
