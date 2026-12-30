export type Memo = {
  id: string;
  title: string;
  content: unknown;
  createdAt: string;
  updatedAt: string;
  trashedAt: string | null;
  pinnedAt: string | null;
  contentText: string | null;
};

export interface MemoRepository {
  // idは画面が決める。もう一度送っても、同じ日記が2つにならない
  create(input: { id: string; title: string; content: unknown }): Promise<Memo>;
  // basedOnは、見て書いた中身のupdatedAt。サーバがそれより新しければ断られる
  update(
    id: string,
    input: { title: string; content: unknown; basedOn: string },
  ): Promise<Memo>;
  remove(id: string): Promise<void>;
  findAll(): Promise<Memo[]>;
  findTrashed(): Promise<Memo[]>;
  restore(id: string): Promise<Memo>;
  purge(id: string): Promise<void>;
  search(q: string): Promise<Memo[]>;
  pin(id: string): Promise<Memo>;
  unpin(id: string): Promise<Memo>;
}
