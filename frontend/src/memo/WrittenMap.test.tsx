import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WrittenMap } from "./WrittenMap";
import type { Memo } from "./types";

// 書いた時刻だけを決めたメモ。ほかの欄は、マップでは見ない
const memoAt = (date: Date): Memo => ({
  id: date.toISOString(),
  title: "",
  content: null,
  createdAt: date.toISOString(),
  updatedAt: date.toISOString(),
  trashedAt: null,
  pinnedAt: null,
  contentText: null,
});

describe("WrittenMap", () => {
  // 2026年11月26日(木)
  const today = new Date(2026, 10, 26);

  it("普段は畳んでおいて、マスを出さない", () => {
    render(<WrittenMap memos={[]} today={today} />);

    expect(
      screen.getByRole("button", { name: "書いた日 ▼" }),
    ).toBeInTheDocument();
    expect(screen.queryByTitle("11月26日(木)")).not.toBeInTheDocument();
  });

  it("押すと開いて、書いた日のマスに印を付ける", async () => {
    render(
      <WrittenMap
        memos={[memoAt(new Date(2026, 10, 24, 21, 0))]}
        today={today}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "書いた日 ▼" }));

    expect(screen.getByTitle("11月24日(火)")).toHaveClass("is-written");
    expect(screen.getByTitle("11月25日(水)")).not.toHaveClass("is-written");
  });

  it("まだ来ていない日のマスは出さない", async () => {
    render(<WrittenMap memos={[]} today={today} />);

    await userEvent.click(screen.getByRole("button", { name: "書いた日 ▼" }));

    expect(screen.getByTitle("11月26日(木)")).toBeInTheDocument();
    expect(screen.queryByTitle("11月27日(金)")).not.toBeInTheDocument();
  });

  it("もう一度押すと畳む", async () => {
    render(<WrittenMap memos={[]} today={today} />);

    await userEvent.click(screen.getByRole("button", { name: "書いた日 ▼" }));
    await userEvent.click(screen.getByRole("button", { name: "書いた日 ▲" }));

    expect(screen.queryByTitle("11月26日(木)")).not.toBeInTheDocument();
  });
});
