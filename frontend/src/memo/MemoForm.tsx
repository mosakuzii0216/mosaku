import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import type { Letter } from "../letter/letterApi";

type Props = {
  date: string;
  // mosakuからの一言。今日の日記のときだけ渡ってくる
  word?: string;
  // 今日の手紙。undefinedは聞いている途中、nullは手紙が無い日
  letter?: Letter | null;
  // 封筒を押したときに、手紙を開く
  onOpenLetter?: () => void;
  title: string;
  // タイトルの下に並べるもの(開いている日記のタグ)
  tags?: ReactNode;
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
  letter,
  onOpenLetter,
  title,
  tags,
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
  // 手紙を聞いているあいだは、一言を見せずに場所だけ取っておく
  // (あとから出すと、タイトルと本文が下にずれるから)
  const wordClass = letter === undefined ? "memo-word is-waiting" : "memo-word";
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
      {/* 手紙が届いた日は、一言の場所に封筒とタイトルと書いた人を出す */}
      {letter ? (
        <button
          type="button"
          className="memo-word memo-letter"
          onClick={onOpenLetter}
        >
          <Mail size={16} />
          <span className="memo-letter-title">{letter.title}</span>
          <span className="memo-letter-from">{letter.author}</span>
        </button>
      ) : (
        word && <p className={wordClass}>{word}</p>
      )}
      <input
        className="title-input"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="タイトル"
        maxLength={100}
      />
      {/* タグの段。白紙のページでも高さを取っておく(保存したときに、本文が下にずれないように) */}
      <div className="memo-tags">{tags}</div>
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
