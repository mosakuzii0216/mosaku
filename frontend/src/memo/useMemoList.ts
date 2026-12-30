import { useCallback, useRef, useState } from "react";
import { apiMemoRepository } from "./apiMemoRepository";
import type { Memo } from "./types";

// 日記の一覧とゴミ箱。サーバから読んで、持っておく
export function useMemoList() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [trashed, setTrashed] = useState<Memo[]>([]);
  // 1回でも読めたか。まだ読めていないのを、「日記が無い」と見せないため
  const [isLoaded, setIsLoaded] = useState(false);
  // 読むたびに番号を付ける。遅れて届いた古い返事で、新しい一覧を上書きしないため
  const lastAsked = useRef(0);
  const lastShown = useRef(0);

  const reload = useCallback(async () => {
    lastAsked.current += 1;
    const turn = lastAsked.current;
    const [active, inTrash] = await Promise.all([
      apiMemoRepository.findAll(),
      apiMemoRepository.findTrashed(),
    ]);
    if (turn > lastShown.current) {
      lastShown.current = turn;
      setMemos(active);
      setTrashed(inTrash);
      setIsLoaded(true);
    }
    return active;
  }, []);

  // 保存した日記を、読み直すのを待たずに一覧へ入れる
  const put = useCallback((saved: Memo) => {
    // まだ届いていない返事は、この保存より前に聞いた古いものなので、出さない
    lastShown.current = lastAsked.current;
    setMemos((list) =>
      list.some((memo) => memo.id === saved.id)
        ? list.map((memo) => (memo.id === saved.id ? saved : memo))
        : [saved, ...list],
    );
  }, []);

  return { memos, trashed, isLoaded, reload, put };
}
