import { API_BASE } from "../apiBase";

// 今日の手紙。backendのletter.tsと同じ形
export type Letter = {
  id: string;
  monthDay: string;
  // 封筒に出す短い言葉
  title: string;
  author: string;
  work: string;
  dateLine: string;
  body: string[];
};

// 今日の手紙を聞く。手紙が無い日はnull
// 誰に届いたかはサーバがCookieで知るので、Cookieも送る
export async function fetchTodayLetter(): Promise<Letter | null> {
  const res = await fetch(`${API_BASE}/letters/today`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error(`letter failed: ${res.status}`);
  const { letter } = (await res.json()) as { letter: Letter | null };
  return letter;
}
