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

  it("削除を押すとonRemoveが呼ばれる", async () => {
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
      screen.getByRole("button", { name: "今日のメモを削除" }),
    );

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
    it("ピン留めを押すと、onTogglePinが呼ばれる", async () => {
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
        screen.getByRole("button", { name: "買い物をピン留め" }),
      );

      expect(onTogglePin).toHaveBeenCalledWith(memo);
    });

    it("ピン留めしたメモだけ、ピン留めが押された状態で出る", () => {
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

      expect(
        screen.getByRole("button", { name: "買い物をピン留め" }),
      ).toHaveAttribute("aria-pressed", "true");
      expect(
        screen.getByRole("button", { name: "今日の日記をピン留め" }),
      ).toHaveAttribute("aria-pressed", "false");
    });

    // 検索結果は、ピン留めしても並びが変わらない。だから出さない
    it("onTogglePinを渡さなければ、ピン留めは出さない", () => {
      render(
        <MemoList
          memos={[makeMemo("1", "買い物")]}
          editingId={null}
          onOpen={() => {}}
          onRemove={() => {}}
        />,
      );

      expect(
        screen.queryByRole("button", { name: "買い物をピン留め" }),
      ).not.toBeInTheDocument();
    });
  });
});
