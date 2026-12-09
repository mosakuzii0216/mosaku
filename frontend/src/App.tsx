import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { MemoSection } from "./memo/MemoSection";
import { TrashSection } from "./memo/TrashSection";
import { MemoForm } from "./memo/MemoForm";
import { AppHeader } from "./AppHeader";
import { useTheme } from "./useTheme";
import { useSearch } from "./memo/useSearch";
import { useTrash } from "./memo/useTrash";
import { useMemos } from "./memo/useMemos";
import { useMe } from "./auth/useMe";
import { logout } from "./auth/meApi";
import { Notice } from "./Notice";
import type { Memo } from "./memo/types";
import "./App.css";
import { Drawer } from "./Drawer";
import { MemoList } from "./memo/MemoList";
import { WrittenMap } from "./memo/WrittenMap";
import { dayKey } from "./memo/mapDays";
import { neighbors } from "./memo/neighbors";
import { WORDS, pickWord } from "./word/words";
import { NightSky } from "./themes/yoru/NightSky";
import { ForestLight } from "./themes/mori/ForestLight";
import { Lighthouse } from "./themes/misaki/Lighthouse";
import { AiPane } from "./ai/AiPane";
import { useAi } from "./ai/useAi";
import { useWriting } from "./useWriting";
import { keepAtEye } from "./keepAtEye";
import { inviteMessage } from "./invitation/inviteMessage";
import { InvitationPanel } from "./invitation/InvitationPanel";
import {
  createInvitation,
  fetchInvitations,
  revokeInvitation,
} from "./invitation/invitationApi";

type Props = { loginFailed?: boolean; inviteFailure?: string | null };

export default function App({ loginFailed = false, inviteFailure }: Props) {
  // Googleから戻ったときの知らせ。ログインの失敗を先に見る
  const [notice, setNotice] = useState(
    loginFailed
      ? "Googleでログインできませんでした。もう一度お試しください。"
      : inviteFailure
        ? inviteMessage(inviteFailure)
        : "",
  );
  const [theme, setTheme] = useTheme();
  const { query, setQuery, results, isSearching } = useSearch();
  const [isListOpen, setIsListOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // マウスのある画面か。スマホでは、急にキーボードを出さないために見る
  const canFocus = matchMedia("(hover: hover)").matches;

  const editor = useEditor({
    // 本文が空のときだけ「ここに書く」を薄く出す。枠が無くても書く場所がわかる
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "ここに書く" }),
    ],
    content: "<p></p>",
    // 開いたら、そのまま本文に書ける
    autofocus: canFocus,
    // 書いている行が、画面の下へ沈まないようにする
    editorProps: { handleScrollToSelection: keepAtEye },
  });

  const m = useMemos(editor);
  const trash = useTrash(m.trashed);
  const me = useMe();
  const ai = useAi();
  // 書いている間は、周りを薄くする
  const writing = useWriting();

  // 開いているメモを書いた日。新しく書くなら今日。例：2026年10月12日(月)
  const editing = m.memos.find((memo) => memo.id === m.editingId);
  const writtenAt = editing ? new Date(editing.createdAt) : new Date();
  const date = writtenAt.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  // 今日の日記には、mosakuからの一言を添える。前の日の日記には出さない
  const today = new Date();
  const word =
    dayKey(writtenAt) === dayKey(today) ? pickWord(WORDS, today) : undefined;

  // 書いた日の順で、前の日記と次の日記
  const { prev, next } = neighbors(m.memos, m.editingId);

  // 一覧や検索結果から開いたら、検索も引き出しも閉じて、エディタに戻す
  const openMemo = (memo: Memo) => {
    // 別の日記を開いたら、AIとの会話は最初から
    if (memo.id !== m.editingId) ai.reset();
    m.open(memo);
    setQuery("");
    setIsListOpen(false);
  };

  // 新しく書く時も、AIとの会話は最初から
  const startNew = async () => {
    ai.reset();
    await m.startNew();
    // 白紙にしたら、そのまま本文に書ける
    if (canFocus) editor?.commands.focus();
  };

  // ログアウトしたら、名札が無い状態から読み直す(新しい匿名ユーザになる)
  const handleLogout = async () => {
    await logout();
    window.location.reload();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault(); // ブラウザの「ページ保存」を止める
        void m.save();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className={writing.isWriting ? "page is-writing" : "page"}>
      {/* 引き出しや招待が開いているあいだ、奥は押せないようにする */}
      <div inert={isListOpen || isInviteOpen}>
        <AppHeader
          query={query}
          theme={theme}
          hasPasskey={me.hasPasskey}
          hasGoogle={me.hasGoogle}
          isPremium={me.isPremium}
          onQueryChange={setQuery}
          onThemeChange={setTheme}
          onOpenList={() => setIsListOpen(true)}
          onOpenInvite={() => setIsInviteOpen(true)}
          onLogout={handleLogout}
          isAiOpen={isAiOpen}
          onToggleAi={() => setIsAiOpen((open) => !open)}
        />
        {notice && <Notice message={notice} onClose={() => setNotice("")} />}

        {/* 検索中は結果だけ見せる。hiddenで隠すだけなので書き換えは消えない */}
        <div hidden={isSearching}>
          <MemoForm
            date={date}
            word={word}
            title={m.title}
            status={m.status}
            isEditing={m.editingId !== null}
            onTitleChange={m.changeTitle}
            onNew={startNew}
            onPrev={prev && (() => openMemo(prev))}
            // 一番新しい日記の次は、白紙のページ。白紙のページには次が無い
            onNext={next ? () => openMemo(next) : editing && startNew}
          >
            {/* 本文を打ち始めたら、周りを薄くする。本文から離れたら戻す */}
            <EditorContent
              editor={editor}
              onInput={writing.start}
              onBlur={writing.stop}
            />
          </MemoForm>
        </div>

        {/* 検索結果は紙の場所に出す。普段の一覧は引き出しの中 */}
        {isSearching && (
          <MemoSection
            results={results}
            query={query}
            editingId={m.editingId}
            onOpen={openMemo}
            onRemove={m.remove}
          />
        )}
      </div>

      {/* 星は夜の書斎だけ */}
      {theme === "yoru" && <NightSky />}
      {/* 光の筋と粒は霧の森だけ */}
      {theme === "mori" && <ForestLight />}
      {/* 灯台は岬の灯台だけ */}
      {theme === "misaki" && <Lighthouse />}

      <Drawer
        isOpen={isListOpen}
        label="メモ一覧"
        onClose={() => setIsListOpen(false)}
      >
        <MemoList
          memos={m.memos}
          editingId={m.editingId}
          onOpen={openMemo}
          onRemove={m.remove}
          onTogglePin={m.togglePin}
        />
        <div className="drawer-foot">
          {/* 未登録のうちは、メモがこの端末にしか無いことを伝える */}
          {!me.hasPasskey && !me.hasGoogle && (
            <p className="drawer-hint">
              メモは今、この端末でだけ開けます。「設定」から登録すると、他の端末でも開けます
            </p>
          )}
          {/* 書いた日は、見たいときだけ開く */}
          <WrittenMap memos={m.memos} today={new Date()} />
          <TrashSection
            memos={m.trashed}
            isOpen={trash.isOpen}
            onToggle={trash.toggle}
            onRestore={m.restore}
            onPurge={m.purge}
          />
        </div>
      </Drawer>

      {/* 招待はモーダルで開く。開くたびに、一覧を読み直す */}
      <Drawer
        isOpen={isInviteOpen}
        label="招待"
        variant="modal"
        onClose={() => setIsInviteOpen(false)}
      >
        <InvitationPanel
          onLoad={fetchInvitations}
          onCreate={createInvitation}
          onRevoke={revokeInvitation}
        />
      </Drawer>

      {/* 選べるAIが届いてから出す。届く前に出すと、はじめに選んでおくAIが決まらない */}
      {isAiOpen && ai.providers && (
        <AiPane
          providers={ai.providers}
          messages={ai.messages}
          isWaiting={ai.isWaiting}
          error={ai.error}
          // 話すときは、開いている日記の文字だけをAIに渡す
          onSend={(provider, text) =>
            void ai.send(provider, editor?.getText() ?? "", text)
          }
          onClose={() => setIsAiOpen(false)}
        />
      )}
    </div>
  );
}
