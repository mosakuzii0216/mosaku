import { API_BASE } from "../apiBase";

// タグ。backendのGET /tagsが返す値の内、画面で使うもの
export type Tag = {
  id: string;
  name: string;
  // 決まった色の名前(例 ai)。付けていなければnull
  color: string | null;
  // テーマのid(例 mori)。色より先に効く。付けていなければnull
  theme: string | null;
  // このタグが付いている日記のid
  memoIds: string[];
};

// 作ったタグを作った順に聞く。誰のタグかはサーバがCookieで知るので、Cookieも送る
export async function fetchTags(): Promise<Tag[]> {
  const res = await fetch(`${API_BASE}/tags`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error(`tags failed: ${res.status}`);
  return res.json() as Promise<Tag[]>;
}

// タグを作る。作ったばかりで、どの日記にも付いていないので、サーバはmemoIdsを返さない。
export async function createTag(name: string): Promise<Omit<Tag, "memoIds">> {
  const res = await fetch(`${API_BASE}/tags`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`create tag failed: ${res.status}`);
  return res.json() as Promise<Omit<Tag, "memoIds">>;
}

// 日記にタグを付ける
export async function attachTag(tagId: string, memoId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/tags/${tagId}/memos/${memoId}`, {
    method: "PUT",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`attach failed: ${res.status}`);
}

// 日記からタグを外す
export async function detachTag(tagId: string, memoId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/tags/${tagId}/memos/${memoId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`detach failed: ${res.status}`);
}
