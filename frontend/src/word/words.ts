// mosakuからの一言。毎日1つ、上から順に届ける。入れ替えても、足してもいい。
export const WORDS = [
  "今日、心が少し動いたのはどんなとき？",
  "最近、ずっと頭の片隅にあることは？",
  "いま、本当はどうしたい？",
  "今日の自分に、一言かけるなら？",
  "最近うれしかった、小さなことは？",
  "迷っていることを、そのまま書いてみる",
  "書けない日は、書けないと書けばいい",
];

// 1日の長さ(ミリ秒)
const DAY_MS = 24 * 60 * 60 * 1000;

// その日に届ける一言。同じ日なら何度聞いても同じで、日付が変わると次の言葉になる
export function pickWord(words: string[], date: Date): string {
  // 1970年1月1日から何日たったか。端末の年月日だけで数えて、時刻は見ない
  // (getTime()で数えると、日本では朝9時に言葉が変わってしまう)
  const day =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
  // 言葉の数で割った余り。7つなら、0~6を繰り返す
  return words[day % words.length];
}
