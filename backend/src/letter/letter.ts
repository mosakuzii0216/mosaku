// 手紙の箱に入っている1通。先人の日記の一節。
export type Letter = {
  // 届いた記録が差す名前。一度決めたら変えない。
  id: string;
  // 書かれた月日。"12-16"の形。今日と同じ月日の手紙を届ける。
  monthDay: string;
  // 封筒に出す短い言葉。本文からそのまま抜く。
  title: string;
  // 書いた人
  author: string;
  // 作品の名前
  work: string;
  // 手紙の頭に出す、日記の日付の行。原文のまま
  dateLine: string;
  // 本文。段落毎に分ける。原文のまま
  body: string[];
};

// 日本は世界標準時より9時間進んでいる(夏時間は無い)
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 日本の日付を "2026-12-16" の形で返す
// サーバは世界標準時で動いているので、そのまま日付を読むと、日本の朝9時までは前の日になる
export function tokyoDay(now: Date): string {
  return new Date(now.getTime() + JST_OFFSET_MS).toISOString().slice(0, 10);
}

// 今日の手紙を選ぶ。今日と同じ月日で、まだ届いていない手紙のうち、箱の先にある1通
// 無いとき(箱にまだ無い・もう全部届いた)はnullを返して、一言を出してもらう
export function pickLetter(
  letters: Letter[],
  deliveredIds: string[],
  day: string,
): Letter | null {
  // "2026-12-16" の後ろの5文字が "12-16"。年は見ない。
  const monthDay = day.slice(5);
  const found = letters.find(
    (letter) =>
      letter.monthDay === monthDay && !deliveredIds.includes(letter.id),
  );
  return found ?? null;
}
