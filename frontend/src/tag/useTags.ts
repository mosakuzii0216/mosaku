import { useEffect, useState } from "react";
import { attachTag, createTag, detachTag, fetchTags, type Tag } from "./tagApi";

// 作ったタグ。聞いたときに1回だけ聞く
export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    fetchTags()
      .then(setTags)
      // 聞けなくても日記は書けるので、タグが無いときと同じにする
      .catch(() => setTags([]));
  }, []);

  // 日記にタグを付ける。どの日記に付いているかはサーバが知っているので、付けたら開き直す
  const attach = async (tagId: string, memoId: string) => {
    await attachTag(tagId, memoId);
    setTags(await fetchTags());
  };

  // 日記からタグを外す。外したら開き直す
  const detach = async (tagId: string, memoId: string) => {
    await detachTag(tagId, memoId);
    setTags(await fetchTags());
  };

  // 名前で付ける。同じ名前のタグがあれば、作らずにそれを付ける(サーバは同じ名前を409で断る)
  const attachByName = async (input: string, memoId: string) => {
    // サーバのtagNameと同じく、前後の空白を落として、続く空白は1つにする
    const name = input.trim().replace(/\s+/g, " ");
    if (name === "") return;
    const tag = tags.find((t) => t.name === name) ?? (await createTag(name));
    await attach(tag.id, memoId);
  };

  return { tags, attach, detach, attachByName };
}
