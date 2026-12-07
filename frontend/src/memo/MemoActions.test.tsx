import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer } from "../Drawer";
import { MemoActions } from "./MemoActions";
import type { Memo } from "./types";

const makeMemo = (pinnedAt: string | null = null): Memo => ({
  id: "1",
  title: "買い物",
  content: {},
  createdAt: "2026-12-06T00:00:00.000Z",
  updatedAt: "2026-12-06T00:00:00.000Z",
  trashedAt: null,
  pinnedAt,
  contentText: null,
});

describe("MemoActions", () => {
  it("「…」を押すと、ピン留めと削除が出る", async () => {
    render(
      <MemoActions
        memo={makeMemo()}
        onRemove={() => {}}
        onTogglePin={() => {}}
      />,
    );
    const more = screen.getByRole("button", { name: "買い物の操作" });
    // はじめは閉じている
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "削除" }),
    ).not.toBeInTheDocument();

    await userEvent.click(more);

    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("button", { name: "ピン留め" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "削除" })).toBeInTheDocument();
  });

  it("「…」をもう一度押すと閉じる", async () => {
    render(
      <MemoActions
        memo={makeMemo()}
        onRemove={() => {}}
        onTogglePin={() => {}}
      />,
    );
    const more = screen.getByRole("button", { name: "買い物の操作" });

    await userEvent.click(more);
    await userEvent.click(more);

    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "削除" }),
    ).not.toBeInTheDocument();
  });

  it("ピン留めを押すと、onTogglePinにメモが渡って閉じる", async () => {
    const onTogglePin = vi.fn();
    const memo = makeMemo();
    render(
      <MemoActions memo={memo} onRemove={() => {}} onTogglePin={onTogglePin} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "買い物の操作" }));
    await userEvent.click(screen.getByRole("button", { name: "ピン留め" }));

    expect(onTogglePin).toHaveBeenCalledWith(memo);
    expect(
      screen.queryByRole("button", { name: "ピン留め" }),
    ).not.toBeInTheDocument();
  });

  it("削除を押すと、onRemoveにメモが渡って閉じる", async () => {
    const onRemove = vi.fn();
    const memo = makeMemo();
    render(
      <MemoActions memo={memo} onRemove={onRemove} onTogglePin={() => {}} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "買い物の操作" }));
    await userEvent.click(screen.getByRole("button", { name: "削除" }));

    expect(onRemove).toHaveBeenCalledWith(memo);
    expect(
      screen.queryByRole("button", { name: "削除" }),
    ).not.toBeInTheDocument();
  });

  it("ピン留めしたメモには、「ピン留めを外す」が出る", async () => {
    render(
      <MemoActions
        memo={makeMemo("2026-12-06T00:00:00.000Z")}
        onRemove={() => {}}
        onTogglePin={() => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "買い物の操作" }));

    expect(
      screen.getByRole("button", { name: "ピン留めを外す" }),
    ).toBeInTheDocument();
  });

  // 検索結果は、ピン留めしても並びが変わらない。だから出さない
  it("onTogglePinを渡さなければ、削除だけが出る", async () => {
    render(<MemoActions memo={makeMemo()} onRemove={() => {}} />);

    await userEvent.click(screen.getByRole("button", { name: "買い物の操作" }));

    expect(screen.getByRole("button", { name: "削除" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "ピン留め" }),
    ).not.toBeInTheDocument();
  });

  describe("Esc", () => {
    it("Escで閉じる。引き出しは閉じない", async () => {
      const onClose = vi.fn();
      render(
        <Drawer isOpen label="メモ一覧" onClose={onClose}>
          <MemoActions memo={makeMemo()} onRemove={() => {}} />
        </Drawer>,
      );
      const more = screen.getByRole("button", { name: "買い物の操作" });

      await userEvent.click(more);
      await userEvent.keyboard("{Escape}");

      expect(more).toHaveAttribute("aria-expanded", "false");
      expect(onClose).not.toHaveBeenCalled();
    });

    it("閉じたあとのEscは、引き出しに届く", async () => {
      const onClose = vi.fn();
      render(
        <Drawer isOpen label="メモ一覧" onClose={onClose}>
          <MemoActions memo={makeMemo()} onRemove={() => {}} />
        </Drawer>,
      );

      // 開いてEscで閉じたあと、もう一度Esc
      await userEvent.click(
        screen.getByRole("button", { name: "買い物の操作" }),
      );
      await userEvent.keyboard("{Escape}");
      await userEvent.keyboard("{Escape}");

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
