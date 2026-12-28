import type { Tag } from "./tagApi";

// その日記に付いているタグ。白紙のページ(idがnull)には、まだ何も付いていない
export function tagsOf(tags: Tag[], memoId: string | null): Tag[] {
  if (memoId === null) return [];
  return tags.filter((tag) => tag.memoIds.includes(memoId));
}
