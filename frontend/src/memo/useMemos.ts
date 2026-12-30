import { useCallback, useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";
import { EditorState } from "@tiptap/pm/state";
import { apiMemoRepository } from "./apiMemoRepository";
import type { Memo } from "./types";
import { useAutoSave } from "./useAutoSave";

const LEAVE_MESSAGE =
  "まだ保存できていません。このまま移ると、書いた分は消えます。移りますか？";

export function useMemos(editor: Editor | null) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [trashed, setTrashed] = useState<Memo[]>([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState(0);
  const [failed, setFailed] = useState(false);
  // 別の日記へ移るところなら入る。書いた分が全部保存されたら、doneを呼ぶ
  const [leaving, setLeaving] = useState<{ done: () => void } | null>(null);

  const reload = useCallback(async () => {
    const [active, inTrash] = await Promise.all([
      apiMemoRepository.findAll(),
      apiMemoRepository.findTrashed(),
    ]);
    setMemos(active);
    setTrashed(inTrash);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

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
    setEditingId(memo ? memo.id : null);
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

  const save = async () => {
    // 保存中にもう一度呼ばれても無視する(連打で新規作成が2回走るのを防ぐ)
    if (!editor || saving) return;
    // 何も書いていない新しいメモは作らない
    if (!editingId && title.trim() === "" && editor.isEmpty) {
      setChanges(0);
      return;
    }
    setSaving(true);
    setStatus("保存中...");
    // ここまでの書き換えは、この保存に入る。保存中に書いた分は、また数える
    setChanges(0);
    try {
      const input = { title, content: editor.getJSON() };
      const memo = editingId
        ? await apiMemoRepository.update(editingId, input)
        : await apiMemoRepository.create(input);
      // 保存の間に別のメモを開いていたら、そちらのままにする
      setEditingId((current) => (current === editingId ? memo.id : current));
      setStatus(editingId ? "更新しました" : "保存しました");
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
    title,
    changeTitle,
    editingId,
    status,
    saving,
    reload,
    startNew,
    open,
    save,
    remove,
    restore,
    purge,
    togglePin,
  };
}
