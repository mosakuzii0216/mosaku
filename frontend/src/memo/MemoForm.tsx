import type { ReactNode } from "react";

type Props = {
  date: string;
  // mosakuからの一言。今日の日記のときだけ渡ってくる
  word?: string;
  title: string;
  status: string;
  isEditing: boolean;
  onTitleChange: (title: string) => void;
  onNew: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  children: ReactNode;
};

export function MemoForm({
  date,
  word,
  title,
  status,
  isEditing,
  onTitleChange,
  onNew,
  // 前の日記・次の日記へ送る。送る先が無いときは渡ってこない
  onPrev,
  onNext,
  children,
}: Props) {
  // 保存が終わった知らせにだけ、墨の印を付ける
  const isSaved = status === "保存しました" || status === "更新しました";
  return (
    <>
      {/* 日付の行の右の端に、前の日記と次の日記へ送る矢印を置く */}
      <p className="memo-date">
        <span>{date}</span>
        <button
          className="day-step"
          aria-label="前の日記"
          disabled={!onPrev}
          onClick={onPrev}
        >
          ‹
        </button>
        <button
          className="day-step"
          aria-label="次の日記"
          disabled={!onNext}
          onClick={onNext}
        >
          ›
        </button>
      </p>
      {word && <p className="memo-word">{word}</p>}
      <input
        className="title-input"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="タイトル"
        maxLength={100}
      />
      <div className="editor">{children}</div>

      <div className="editor-actions">
        {isEditing && (
          <button className="ghost-button" onClick={onNew}>
            新規
          </button>
        )}
      </div>
      {/* 知らせが変わるたびに作り直して、にじむ動きを頭から見せる */}
      <p
        key={status}
        className={isSaved ? "memo-status is-saved" : "memo-status"}
      >
        {status}
      </p>
    </>
  );
}
