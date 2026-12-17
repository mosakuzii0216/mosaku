import type { Letter } from "./letterApi";

type Props = {
  letter: Letter;
  // 返事を書く。今日の日記の一番上に、この手紙を引く
  onReply: () => void;
};

// 開いた手紙。日付の行、本文、書いた人と作品の順に並べる
export function LetterView({ letter, onReply }: Props) {
  return (
    <>
      <p className="letter-date">{letter.dateLine}</p>
      <div className="letter-body">
        {/* 本文は段落毎に出す。並びは変わらないので、keyは何番目か */}
        {letter.body.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
      <p className="letter-from">
        {letter.author}『{letter.work}』
      </p>
      <button className="ghost-button letter-reply" onClick={onReply}>
        返事を書く
      </button>
    </>
  );
}
