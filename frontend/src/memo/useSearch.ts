import { useState } from "react";
import type { Memo } from "./types";

// 日記を探す。もう手元にある一覧から探すので、サーバには聞かない
// 聞くと、探した言葉がURLに入って、サーバの記録に残ってしまう
export function useSearch(memos: Memo[]) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const isSearching = q !== "";

  const has = (text: string | null) => !!text?.toLowerCase().includes(q);
  const results = memos
    .filter((memo) => isSearching && (has(memo.title) || has(memo.contentText)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return { query, setQuery, results, isSearching };
}
