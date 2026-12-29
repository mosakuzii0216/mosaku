import { useState, type SubmitEvent } from "react";
import { Plus } from "lucide-react";
import type { Tag } from "./tagApi";
import { TagList } from "./TagList";
import { tagsOf } from "./tagsOf";

type Props = {
  // 作ったタグ全部
  tags: Tag[];
  // 開いている日記のid
  memoId: string;
  // 名前で付ける。同じ名前のタグが無ければ、作ってから付ける
  onAttachByName: (name: string, memoId: string) => Promise<void>;
};

// タイトルの下。付いているタグと「＋」を並べる。「＋」を押すと、タグを付ける窓が開く
export function TagPicker({ tags, memoId, onAttachByName }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");

  // 打った名前で付ける。付けたら欄を空にして、続けて打てるようにする
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onAttachByName(name, memoId);
    setName("");
  };

  return (
    <div className="tag-picker">
      <TagList tags={tagsOf(tags, memoId)} />
      <button
        type="button"
        className="tag tag-add"
        aria-label="タグを付ける"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Plus size={14} />
      </button>
      {isOpen && (
        <div className="tag-panel">
          <form className="tag-new" onSubmit={handleSubmit}>
            <input
              aria-label="新しいタグの名前"
              placeholder="新しいタグ"
              // サーバが受け取れる長さ(backendのtag.tsと同じ数)
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit">作る</button>
          </form>
        </div>
      )}
    </div>
  );
}
