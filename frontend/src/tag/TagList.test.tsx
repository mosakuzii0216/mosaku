import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { TagList } from "./TagList";
import type { Tag } from "./tagApi";

const tags: Tag[] = [
  { id: "t1", name: "旅", color: null, theme: "mori", memoIds: ["m1"] },
  { id: "t2", name: "仕事", color: "ai", theme: null, memoIds: [] },
];

describe("TagList", () => {
  it("タグの名前を、渡した順に並べる", () => {
    render(<TagList tags={tags} />);

    const list = screen.getByRole("list", { name: "タグ" });
    const names = within(list)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(names).toEqual(["旅", "仕事"]);
  });

  it("タグが1つも無ければ、何も出さない", () => {
    const { container } = render(<TagList tags={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
