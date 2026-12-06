import type { Memo } from "./types";

// 開いている日記の、前の日記と次の日記。書いた日(createdAt)の順で探す
export function neighbors(memos: Memo[], id: string | null) {
  // 書いた順(古い順)に並べ直す。一覧はピン留めと書き換えた順で届くので、そのままでは使えない
  const sorted = memos.toSorted(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
  const i = sorted.findIndex((memo) => memo.id === id);
  // 新しく書いているとき(一覧にまだ無いとき)は、一番新しい日記の次にいる
  if (i === -1) return { prev: sorted.at(-1), next: undefined };
  return { prev: sorted[i - 1], next: sorted[i + 1] };
}
