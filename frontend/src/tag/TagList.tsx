import type { Tag } from "./tagApi";

type Props = {
  tags: Tag[];
};

// タグを、丸い札にして並べる。1つも無ければ何も出さない
export function TagList({ tags }: Props) {
  if (tags.length === 0) return null;
  return (
    <ul className="tag-list" aria-label="タグ">
      {tags.map((tag) => (
        <li key={tag.id} className="tag">
          {tag.name}
        </li>
      ))}
    </ul>
  );
}
