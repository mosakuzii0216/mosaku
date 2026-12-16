import { useEffect, useState } from "react";
import { fetchTodayLetter, type Letter } from "./letterApi";

// 今日の手紙。undefinedは聞いている途中、nullは手紙が無い日(一言を出す)
// 開いたときは必ず今日の白紙なので、開いたときに1回だけ聞く
export function useTodayLetter() {
  const [letter, setLetter] = useState<Letter | null>();

  useEffect(() => {
    fetchTodayLetter()
      .then(setLetter)
      // 聞けなくても日記は書けるので、手紙が無い日と同じく一言を出す
      .catch(() => setLetter(null));
  }, []);

  return letter;
}
