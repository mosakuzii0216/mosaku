import { useState } from "react";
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

  // 選んだら閉じてから、ピン留めか削除する
  const choose = (action: (memo: Memo) => void) => {
    setIsOpen(false);
    action(memo);
  };

  return (
    <>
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
    </>
  );
}
