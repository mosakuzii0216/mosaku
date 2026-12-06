import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoForm } from "./MemoForm";

const base = {
  date: "2026年10月12日(月)",
  title: "",
  status: "",
  isEditing: false,
  onTitleChange: () => {},
  onNew: () => {},
  children: <div>エディタ</div>,
};

describe("MemoForm", () => {
  // 自動で保存されるので、保存ボタンは出ない
  it("編集中でなければ「保存」も「新規」も出ない", () => {
    render(<MemoForm {...base} />);

    expect(
      screen.queryByRole("button", { name: "保存" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "新規" }),
    ).not.toBeInTheDocument();
  });

  it("編集中なら「新規」だけが出る", () => {
    render(<MemoForm {...base} isEditing />);

    expect(
      screen.queryByRole("button", { name: "更新" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "新規" })).toBeInTheDocument();
  });

  it("タイトルを打つとonTitleChangeが呼ばれる", async () => {
    const onTitleChange = vi.fn();
    render(<MemoForm {...base} onTitleChange={onTitleChange} />);

    await userEvent.type(screen.getByRole("textbox"), "森");

    expect(onTitleChange).toHaveBeenCalledWith("森");
  });

  it("渡された日付をそのまま出す", () => {
    render(<MemoForm {...base} />);

    expect(screen.getByText("2026年10月12日(月)")).toBeInTheDocument();
  });

  it("保存が終わった知らせには、墨の印を付ける", () => {
    render(<MemoForm {...base} status="更新しました" />);

    expect(screen.getByText("更新しました")).toHaveClass("is-saved");
  });

  it("保存中の知らせには、印を付けない", () => {
    render(<MemoForm {...base} status="保存中..." />);

    expect(screen.getByText("保存中...")).not.toHaveClass("is-saved");
  });

  it("一言を渡されたら、日付のすぐ下に出す", () => {
    render(<MemoForm {...base} word="いま、本当はどうしたい？" />);

    const word = screen.getByText("いま、本当はどうしたい？");
    expect(word).toHaveClass("memo-word");
    // 一言のすぐ上が、日付の行
    expect(word.previousElementSibling).toHaveTextContent("2026年10月12日(月)");
  });

  it("一言が無ければ、日付のすぐ下はタイトルになる", () => {
    render(<MemoForm {...base} />);

    expect(
      screen.getByRole("textbox").previousElementSibling,
    ).toHaveTextContent("2026年10月12日(月)");
  });

  it("前の日記があれば、「前の日記」を押して開ける", async () => {
    const onPrev = vi.fn();
    render(<MemoForm {...base} onPrev={onPrev} />);

    await userEvent.click(screen.getByRole("button", { name: "前の日記" }));

    expect(onPrev).toHaveBeenCalledOnce();
  });

  it("次の日記があれば、「次の日記」を押して開ける", async () => {
    const onNext = vi.fn();
    render(<MemoForm {...base} onNext={onNext} />);

    await userEvent.click(screen.getByRole("button", { name: "次の日記" }));

    expect(onNext).toHaveBeenCalledOnce();
  });

  it("送る先が無ければ、矢印は押せない", () => {
    render(<MemoForm {...base} />);

    expect(screen.getByRole("button", { name: "前の日記" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "次の日記" })).toBeDisabled();
  });

  // 日付の行ごと、書いている間は薄くなる
  it("矢印は、日付と同じ行に置く", () => {
    render(<MemoForm {...base} onPrev={() => {}} onNext={() => {}} />);

    const row = screen.getByText("2026年10月12日(月)").parentElement;
    expect(row).toHaveClass("memo-date");
    expect(row).toContainElement(
      screen.getByRole("button", { name: "前の日記" }),
    );
    expect(row).toContainElement(
      screen.getByRole("button", { name: "次の日記" }),
    );
  });
});
