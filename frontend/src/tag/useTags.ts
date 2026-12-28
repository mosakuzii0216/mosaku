import { useEffect, useState } from "react";
import { fetchTags, type Tag } from "./tagApi";

// 作ったタグ。聞いたときに1回だけ聞く
export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    fetchTags()
      .then(setTags)
      // 聞けなくても日記は書けるので、タグが無いときと同じにする
      .catch(() => setTags([]));
  }, []);

  return { tags };
}
