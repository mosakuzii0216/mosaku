import { apiMemoRepository } from "./apiMemoRepository";
import { fingerprint, type Written } from "./fingerprint";
import type { Opened } from "./opened";
import type { Memo } from "./types";

const PREFIX = "mosaku-draft-";

// 書きかけの日記。サーバに保存できるまで、端末(localStorage)にも残しておく
export type Draft = Written & { opened: Opened };

export function writeDraft(draft: Draft): void {
  try {
    localStorage.setItem(PREFIX + draft.opened.id, JSON.stringify(draft));
  } catch {
    // 端末がいっぱいなら残せない。サーバへの保存は続ける
  }
}

export function clearDraft(id: string): void {
  localStorage.removeItem(PREFIX + id);
}

const draftKeys = () =>
  Object.keys(localStorage).filter((key) => key.startsWith(PREFIX));

// 書きかけを全部消す。ログアウトしたら、次に使う人に見えないように
export function clearDrafts(): void {
  for (const key of draftKeys()) localStorage.removeItem(key);
}

function readDraft(key: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "") as Draft;
  } catch {
    return null;
  }
}

// 前に保存できないまま閉じた日記を探す
export async function findDraft(): Promise<Draft | undefined> {
  const drafts = draftKeys()
    .map(readDraft)
    .filter((draft) => draft !== null);
  if (drafts.length === 0) return;
  const memos = await findAllSoon();
  // 閉じる間際の保存は、届いたかわからないまま終わる。サーバと同じ中身なら届いているので、片付ける
  const isSaved = (draft: Draft) =>
    memos.some(
      (memo) =>
        memo.id === draft.opened.id && fingerprint(memo) === fingerprint(draft),
    );
  for (const draft of drafts.filter(isSaved)) clearDraft(draft.opened.id);
  return drafts.find((draft) => !isSaved(draft));
}

// 一覧を読む。画面を出すのを待たせているので、読めなければ5秒で諦める
function findAllSoon(): Promise<Memo[]> {
  const giveUp = new Promise<Memo[]>((done) => setTimeout(done, 5_000, []));
  return Promise.race([apiMemoRepository.findAll(), giveUp]).catch(() => []);
}
