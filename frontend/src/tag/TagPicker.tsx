import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Check, Plus } from "lucide-react";
import type { Tag } from "./tagApi";
import { TagList } from "./TagList";
import { tagsOf } from "./tagsOf";

type Props = {
  // 作ったタグ全部
  tags: Tag[];
  // 開いている日記のid
  memoId: string;
  onAttach: (tagId: string, memoId: string) => Promise<void>;
  onDetach: (tagId: string, memoId: string) => Promise<void>;
  // 名前で付ける。同じ名前のタグが無ければ、作ってから付ける
  onAttachByName: (name: string, memoId: string) => Promise<void>;
};

// タイトルの下。付いているタグと「＋」を並べる。「＋」を押すと、作ったタグが全部並んだ窓が開く
export function TagPicker({
  tags,
  memoId,
  onAttach,
  onDetach,
  onAttachByName,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 窓の外を押したら閉じる
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    // Escで閉じる
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    // 閉じたら見張りをやめる
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  // 打った名前で付ける。付けたら欄を空にして、続けて打てるようにする
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onAttachByName(name, memoId);
    setName("");
  };

  return (
    <div className="tag-picker" ref={ref}>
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
          <p className="tag-panel-label">作ったタグ</p>
          <ul className="tag-choices">
            {tags.map((tag) => {
              // 付いていれば、押すと外す。付いていなければ、押すと付ける
              const isOn = tag.memoIds.includes(memoId);
              const toggle = isOn ? onDetach : onAttach;
              return (
                <li key={tag.id}>
                  <button
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => void toggle(tag.id, memoId)}
                  >
                    <Check size={14} />
                    {tag.name}
                  </button>
                </li>
              );
            })}
          </ul>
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
