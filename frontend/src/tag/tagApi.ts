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
