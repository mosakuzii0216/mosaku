import { fingerprint } from "./fingerprint";
import type { Memo } from "./types";

// 開いている日記が、サーバのどの中身を見て書いたものか
export type Opened = {
  id: string;
  // 最後に見たときのupdatedAt。まだサーバに無い日記ならnull
  updatedAt: string | null;
  // この画面が知っている中身の指紋。最後に見た中身と、送ったけれどまだ返事をもらえていない中身
  known: string[];
};

export const openedOf = (memo: Memo): Opened => ({
  id: memo.id,
  updatedAt: memo.updatedAt,
  known: [fingerprint(memo)],
});

// 白紙。idはサーバに付けてもらわずに、先に決めておく
// 返事だけが届かなくてもう一度送っても、同じ日記だとサーバにわかるので、2つにならない
export const blankPage = (): Opened => ({
  id: crypto.randomUUID(),
  updatedAt: null,
  known: [],
});
