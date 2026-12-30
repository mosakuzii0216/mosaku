import { useEffect, useEffectEvent } from "react";
import { ThemeSwitch } from "./ThemeSwitch";
import { GoogleLogin } from "./auth/GoogleLogin";
import { Menu } from "./Menu";
import { MOD } from "./shortcut";
import type { Theme } from "./theme";
import { FeedbackForm } from "./feedback/FeedbackForm";
import { sendFeedback } from "./feedback/feedbackApi";
import { checkInvitation } from "./invitation/invitationApi";

type Props = {
  query: string;
  theme: Theme;
  hasPasskey: boolean;
  hasGoogle: boolean;
  isPremium: boolean;
  onQueryChange: (q: string) => void;
  onThemeChange: (theme: Theme) => void;
  onLogout: () => void;
  // 日記がまだ無ければundefined
  onDownload?: () => void;
  onOpenList: () => void;
  onOpenInvite: () => void;
  isAiOpen: boolean;
  onToggleAi: () => void;
};

export function AppHeader({
  query,
  theme,
  hasPasskey,
  hasGoogle,
  isPremium,
  onQueryChange,
  onThemeChange,
  onLogout,
  onDownload,
  onOpenList,
  onOpenInvite,
  isAiOpen,
  onToggleAi,
}: Props) {
  const registered = hasPasskey || hasGoogle;
  // 登録に使ったもの。例：Google・パスキー
  const ways = [hasGoogle && "Google", hasPasskey && "パスキー"]
    .filter(Boolean)
    .join("・");

  // ⌘J(WindownsはCtrl+J)で、どこからでもAIの席を開け閉めする
  // キーが押されたときは、一番新しいonToggleAiを呼ぶ
  const toggleAi = useEffectEvent(onToggleAi);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "j" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleAi();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="app-head">
      {/* 見た目は設定のボタンとそろえる */}
      <button className="menu-trigger" onClick={onOpenList}>
        一覧
      </button>
      <input
        className="search-input"
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="検索"
      />
      {/* 開いているあいだは、設定と同じく色を変える */}
      <button
        className="menu-trigger ai-toggle"
        aria-expanded={isAiOpen}
        onClick={onToggleAi}
      >
        AI
        {/* マウスを乗せたら、キーでも開けることを見せる */}
        <kbd className="ai-shortcut" aria-hidden="true">
          {MOD} J
        </kbd>
      </button>
      <Menu label="設定">
        <p className="menu-label">テーマ</p>
        <ThemeSwitch theme={theme} onChange={onThemeChange} />
        <p className="menu-label">アカウント</p>
        <div className="account-head">
          <p className="account-state">
            {registered
              ? `登録済み：${ways}`
              : "未登録：今はこの端末からしか開けません"}
          </p>
          {!registered && (
            <p className="account-note">
              登録すると、他の端末でも同じメモを開けます
            </p>
          )}
        </div>
        {/* Googleがまだなら出す。パスキーだけで登録した人も、ここからGoogleでつなげる */}
        {!hasGoogle && <GoogleLogin onCheck={checkInvitation} />}
        {/* 招待で登録した人と開発者は、招待コードを作れる */}
        {isPremium && (
          <button className="ghost-button invite-open" onClick={onOpenInvite}>
            招待する
          </button>
        )}
        <p className="menu-label">手元に残す</p>
        <button
          className="ghost-button download-button"
          onClick={onDownload}
          disabled={!onDownload}
        >
          日記を全部ダウンロード
        </button>
        <p className="menu-label">目安箱</p>
        <FeedbackForm onSend={sendFeedback} />
        {/* 匿名のまま押すとメモに二度と戻れないので、登録済みのときだけ出す */}
        {registered && (
          <button className="ghost-button logout-button" onClick={onLogout}>
            ログアウト
          </button>
        )}
        {/* 規約とプライバシーポリシーは、登録していてもいなくても読めるようにする */}
        <p className="legal-links">
          <a href="/terms.html">利用規約</a>
          <a href="/privacy.html">プライバシーポリシー</a>
        </p>
      </Menu>
    </header>
  );
}
