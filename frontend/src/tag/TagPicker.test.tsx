import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TagPicker } from "./TagPicker";
import type { Tag } from "./tagApi";

// 旅だけが、開いている日記(m1)に付いている
const tags: Tag[] = [
  { id: "t1", name: "旅", color: null, theme: null, memoIds: ["m1"] },
  { id: "t2", name: "仕事", color: null, theme: null, memoIds: ["m2"] },
];

const renderPicker = (
  onAttachByName = vi.fn().mockResolvedValue(undefined),
  all = tags,
) =>
  render(<TagPicker tags={all} memoId="m1" onAttachByName={onAttachByName} />);

describe("TagPicker", () => {
  it("開いている日記に付いているタグと「＋」を並べる。窓は閉じている", () => {
    renderPicker();

    const list = screen.getByRole("list", { name: "タグ" });
    const names = within(list)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(names).toEqual(["旅"]);
    expect(
      screen.getByRole("button", { name: "タグを付ける" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("textbox", { name: "新しいタグの名前" }),
    ).not.toBeInTheDocument();
  });

  it("付いているタグが無くても、「＋」は出す", () => {
    renderPicker(undefined, [tags[1]]);

    expect(
      screen.queryByRole("list", { name: "タグ" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "タグを付ける" }),
    ).toBeInTheDocument();
  });

  it("「＋」を押すと窓が開き、もう一度押すと閉じる", async () => {
    renderPicker();
    const add = screen.getByRole("button", { name: "タグを付ける" });

    await userEvent.click(add);
    expect(add).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("textbox", { name: "新しいタグの名前" }),
    ).toBeInTheDocument();

    await userEvent.click(add);
    expect(add).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("textbox", { name: "新しいタグの名前" }),
    ).not.toBeInTheDocument();
  });

  it("名前を打って「作る」を押すと、その名前で開いている日記に付けて、欄を空にする", async () => {
    const onAttachByName = vi.fn().mockResolvedValue(undefined);
    renderPicker(onAttachByName);
    await userEvent.click(screen.getByRole("button", { name: "タグを付ける" }));
    const input = screen.getByRole("textbox", { name: "新しいタグの名前" });

    await userEvent.type(input, "読んだ本");
    await userEvent.click(screen.getByRole("button", { name: "作る" }));

    expect(onAttachByName).toHaveBeenCalledWith("読んだ本", "m1");
    expect(input).toHaveValue("");
  });

  it("Enterでも付ける。窓は開いたままで、続けて打てる", async () => {
    const onAttachByName = vi.fn().mockResolvedValue(undefined);
    renderPicker(onAttachByName);
    await userEvent.click(screen.getByRole("button", { name: "タグを付ける" }));
    const input = screen.getByRole("textbox", { name: "新しいタグの名前" });

    await userEvent.type(input, "散歩{Enter}");

    expect(onAttachByName).toHaveBeenCalledWith("散歩", "m1");
    expect(input).toHaveValue("");
    expect(input).toBeInTheDocument();
  });

  // サーバが受け取れるのは20字まで(backendのtag.tsと同じ数)
  it("21字目からは打てない", async () => {
    renderPicker();
    await userEvent.click(screen.getByRole("button", { name: "タグを付ける" }));
    const input = screen.getByRole("textbox", { name: "新しいタグの名前" });

    await userEvent.type(input, "あ".repeat(21));

    expect(input).toHaveValue("あ".repeat(20));
  });
});
