import { useEffect, useRef, useState } from "react";
import { Ellipsis } from "lucide-react";
import type { Memo } from "./types";

type Props = {
  memo: Memo;
  onRemove: (memo: Memo) => void;
  // 渡さなければ(検索結果)、ピン留めは出さない
  onTogglePin?: (memo: Memo) => void;
};

// 一覧の行の右の「...」。押すとピン留めと削除が横に出る
export function MemoActions({ memo, onRemove, onTogglePin }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 外を押したら閉じる。別の行の「...」外を押したときも閉じる
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    // Escで閉じる。引き出しまで閉じないように、ここで止める
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    // 引き出しより先に受け取る
    document.addEventListener("keydown", onKeyDown, true);
    // 閉じたら見張りをやめる
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [isOpen]);

  // 選んだら閉じてから、ピン留めか削除する
  const choose = (action: (memo: Memo) => void) => {
    setIsOpen(false);
    action(memo);
  };

  return (
    <div className="memo-more-wrap" ref={ref}>
      <button
        className="memo-more"
        aria-label={`${memo.title}の操作`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Ellipsis size={16} />
      </button>
      {isOpen && (
        <div className="memo-actions">
          {onTogglePin && (
            <button onClick={() => choose(onTogglePin)}>
              {memo.pinnedAt !== null ? "ピン留めを外す" : "ピン留め"}
            </button>
          )}
          <button onClick={() => choose(onRemove)}>削除</button>
        </div>
      )}
    </div>
  );
}
