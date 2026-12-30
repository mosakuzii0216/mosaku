import type { Memo, MemoRepository } from "./types";
import { API_BASE } from "../apiBase";

// サーバが受け取れる大きさ(backendのset-up-app.tsと同じ数)
const BODY_LIMIT = 1024 * 1024;
// 画面を閉じても、送り終わるまで続けてもらえる大きさ
const KEEPALIVE_LIMIT = 64 * 1024;
// 返事が来ないまま待ち続けないように、20秒たったら失敗にする
const timeout = () => AbortSignal.timeout(20_000);

// 保存を断られた。わけはstatusで見分ける
// 409(ほかの画面が先に書き換えていた)なら、今サーバにある日記がcurrentに入る
export class SaveError extends Error {
  readonly status: number;
  readonly current?: Memo;

  constructor(status: number, current?: Memo) {
    super(`save failed: ${status}`);
    this.status = status;
    this.current = current;
  }
}

// 日記を送る。新しい日記も書き換えも、送り方は同じ
async function send(method: string, path: string, input: unknown) {
  const body = JSON.stringify(input);
  const { size } = new Blob([body]);
  // 長すぎる日記は、送っても断られる。10秒おきに送り直して通信量を使わないように、ここで断る
  if (size > BODY_LIMIT) throw new SaveError(413);
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body,
    // 保存は、画面を閉じても送り終わるまで続けてもらう。大きすぎると送れなくなるので、普通に送る
    keepalive: size <= KEEPALIVE_LIMIT,
    signal: timeout(),
  });
  if (res.status === 409) {
    const { memo } = (await res.json()) as { memo: Memo };
    throw new SaveError(409, memo);
  }
  if (!res.ok) throw new SaveError(res.status);
  return res.json() as Promise<Memo>;
}

export const apiMemoRepository: MemoRepository = {
  create: (input) => send("POST", "/memos", input),

  update: (id, input) => send("PATCH", `/memos/${id}`, input),

  async remove(id) {
    const res = await fetch(`${API_BASE}/memos/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`remove failed: ${res.status}`);
  },

  async findAll() {
    const res = await fetch(`${API_BASE}/memos`, {
      credentials: "include",
      signal: timeout(),
    });
    if (!res.ok) throw new Error(`findAll failed: ${res.status}`);
    return res.json() as Promise<Memo[]>;
  },

  async findTrashed() {
    const res = await fetch(`${API_BASE}/memos/trash`, {
      credentials: "include",
      signal: timeout(),
    });
    if (!res.ok) throw new Error(`findTrashed failed: ${res.status}`);
    return res.json() as Promise<Memo[]>;
  },

  async restore(id) {
    const res = await fetch(`${API_BASE}/memos/${id}/restore`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`restore failed: ${res.status}`);
    return res.json() as Promise<Memo>;
  },

  async purge(id) {
    const res = await fetch(`${API_BASE}/memos/${id}/purge`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`purge failed: ${res.status}`);
  },

  async search(q) {
    const res = await fetch(
      `${API_BASE}/memos/search?q=${encodeURIComponent(q)}`,
      { credentials: "include" },
    );
    if (!res.ok) throw new Error(`search failed: ${res.status}`);
    return res.json() as Promise<Memo[]>;
  },

  async pin(id) {
    const res = await fetch(`${API_BASE}/memos/${id}/pin`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`pin failed: ${res.status}`);
    return res.json() as Promise<Memo>;
  },

  async unpin(id) {
    const res = await fetch(`${API_BASE}/memos/${id}/pin`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`unpin failed: ${res.status}`);
    return res.json() as Promise<Memo>;
  },
};
