import { useState } from "react";
import { mapDays } from "./mapDays";
import type { Memo } from "./types";

type Props = {
  memos: Memo[];
  today: Date;
};

// 書いた日のマップ。普段は畳んでおいて、押したときだけ開く
export function WrittenMap({ memos, today }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  // まだ来ていない日は出さない。今週の列は、今日のマスで終わる
  const days = mapDays(memos, today).filter((day) => !day.isFuture);

  return (
    <>
      <h2>
        <button
          className="fold-toggle"
          onClick={() => setIsOpen((open) => !open)}
        >
          書いた日 {isOpen ? "▲" : "▼"}
        </button>
      </h2>
      {isOpen && (
        <div className="written-map">
          {days.map((day) => (
            <span
              key={day.key}
              className={day.isWritten ? "map-day is-written" : "map-day"}
              // マウスを乗せると、その日の日付が出る。例：11月24日(火)
              title={day.date.toLocaleDateString("ja-JP", {
                month: "long",
                day: "numeric",
                weekday: "short",
              })}
            />
          ))}
        </div>
      )}
    </>
  );
}
