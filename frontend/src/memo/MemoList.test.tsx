import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoList } from "./MemoList";
import type { Memo } from "./types";

const makeMemo = (id: string, title: string): Memo => ({
  id,
  title,
  content: {},
  createdAt: "2026-09-12T00:00:00.000Z",
  updatedAt: "2026-09-12T00:00:00.000Z",
  trashedAt: null,
  pinnedAt: null,
  contentText: null,
});

describe("MemoList", () => {
  it("メモのタイトルをボタンとして表示する", () => {
    render(
      <MemoList
        memos={[makeMemo("1", "今日のメモ")]}
        editingId={null}
        onOpen={() => {}}
        onRemove={() => {}}
      />,
    );

    expect(
      screen.getByRole("button", { name: "今日のメモ" }),
    ).toBeInTheDocument();
  });

  it("行に、最後に書いた日と本文の書き出しを出す", () => {
    const memo = {
      ...makeMemo("1", "今日のメモ"),
      contentText: "散歩に行った",
    };
    render(
      <MemoList
        memos={[memo]}
        editingId={null}
        onOpen={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(screen.getByText("2026/9/12")).toBeInTheDocument();
    expect(screen.getByText("散歩に行った")).toBeInTheDocument();
  });

  it("編集中のメモにis-editingが付く", () => {
    render(
      <MemoList
        memos={[makeMemo("1", "今日のメモ")]}
        editingId="1"
        onOpen={() => {}}
        onRemove={() => {}}
      />,
    );

    expect(screen.getByRole("listitem")).toHaveClass("is-editing");
  });

  it("「…」から削除すると、onRemoveが呼ばれる", async () => {
    const onRemove = vi.fn();
    const memo = makeMemo("1", "今日のメモ");

    render(
      <MemoList
        memos={[memo]}
        editingId={null}
        onOpen={() => {}}
        onRemove={onRemove}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "今日のメモの操作" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "削除" }));

    expect(onRemove).toHaveBeenCalledWith(memo);
  });

  it("メモが1つも無ければ、ここに並ぶと案内する", () => {
    render(
      <MemoList
        memos={[]}
        editingId={null}
        onOpen={() => {}}
        onRemove={() => {}}
      />,
    );

    expect(
      screen.getByText("書いたメモは、ここに並びます"),
    ).toBeInTheDocument();
  });

  describe("ピン留め", () => {
    it("「…」からピン留めすると、onTogglePinが呼ばれる", async () => {
      const onTogglePin = vi.fn();
      const memo = makeMemo("1", "買い物");

      render(
        <MemoList
          memos={[memo]}
          editingId={null}
          onOpen={() => {}}
          onRemove={() => {}}
          onTogglePin={onTogglePin}
        />,
      );

      await userEvent.click(
        screen.getByRole("button", { name: "買い物の操作" }),
      );
      await userEvent.click(screen.getByRole("button", { name: "ピン留め" }));

      expect(onTogglePin).toHaveBeenCalledWith(memo);
    });

    it("ピン留めしたメモだけ、タイトルの前にピンの印が付く", () => {
      const pinned = {
        ...makeMemo("1", "買い物"),
        pinnedAt: "2026-12-06T00:00:00.000Z",
      };

      render(
        <MemoList
          memos={[pinned, makeMemo("2", "今日の日記")]}
          editingId={null}
          onOpen={() => {}}
          onRemove={() => {}}
          onTogglePin={() => {}}
        />,
      );

      const [shopping, diary] = screen.getAllByRole("listitem");
      expect(shopping.querySelector(".pin-icon")).toBeInTheDocument();
      expect(diary.querySelector(".pin-icon")).not.toBeInTheDocument();
    });
  });

  describe("「…」の横並び", () => {
    it("別の行の「…」を押すと、前の行の横並びは閉じる", async () => {
      render(
        <MemoList
          memos={[makeMemo("1", "今日のメモ"), makeMemo("2", "買い物")]}
          editingId={null}
          onOpen={() => {}}
          onRemove={() => {}}
        />,
      );
      const today = screen.getByRole("button", { name: "今日のメモの操作" });
      const shopping = screen.getByRole("button", { name: "買い物の操作" });

      await userEvent.click(today);
      await userEvent.click(shopping);

      // 開いているのは、あとから押した買い物だけ
      expect(today).toHaveAttribute("aria-expanded", "false");
      expect(shopping).toHaveAttribute("aria-expanded", "true");
      expect(screen.getAllByRole("button", { name: "削除" })).toHaveLength(1);
    });

    it("一覧の外を押すと、横並びは閉じる", async () => {
      render(
        <MemoList
          memos={[makeMemo("1", "今日のメモ")]}
          editingId={null}
          onOpen={() => {}}
          onRemove={() => {}}
        />,
      );
      const more = screen.getByRole("button", { name: "今日のメモの操作" });

      await userEvent.click(more);
      await userEvent.click(document.body);

      expect(more).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByRole("button", { name: "削除" }),
      ).not.toBeInTheDocument();
    });
  });
});
