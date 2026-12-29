import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoForm } from "./MemoForm";
import type { Letter } from "../letter/letterApi";

const letter: Letter = {
  id: "santoka-1020",
  monthDay: "10-20",
  title: "歩かない日はさみしい",
  author: "種田山頭火",
  work: "行乞記",
  dateLine: "十月廿日　晴、曇、雨、そして晴",
  body: ["歩かない日はさみしい、……"],
};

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

  it("渡したタグを、タイトルのすぐ下、本文の上の段に出す", () => {
    render(<MemoForm {...base} tags={<p>旅</p>} />);

    // タグは段の中に入る。段は、白紙のページでも高さを取っておくための入れ物
    const row = screen.getByText("旅").parentElement;
    expect(row?.previousElementSibling).toBe(
      screen.getByPlaceholderText("タイトル"),
    );
    expect(row?.nextElementSibling).toHaveClass("editor");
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
    render(
      <MemoForm {...base} word="いま、本当はどうしたい？" letter={null} />,
    );

    const word = screen.getByText("いま、本当はどうしたい？");
    expect(word).toHaveClass("memo-word");
    expect(word).not.toHaveClass("is-waiting");
    // 一言のすぐ上が、日付の行
    expect(word.previousElementSibling).toHaveTextContent("2026年10月12日(月)");
  });

  it("手紙が届いた日は、一言の代わりに、封筒とタイトルと書いた人を出す", () => {
    render(
      <MemoForm {...base} word="いま、本当はどうしたい？" letter={letter} />,
    );

    const envelope = screen.getByRole("button", {
      name: "歩かない日はさみしい 種田山頭火",
    });
    // 一言と同じ場所に、同じ線で出す
    expect(envelope).toHaveClass("memo-word");
    expect(envelope.previousElementSibling).toHaveTextContent(
      "2026年10月12日(月)",
    );
    expect(
      screen.queryByText("いま、本当はどうしたい？"),
    ).not.toBeInTheDocument();
  });

  it("封筒を押すと、手紙を開く", async () => {
    const onOpenLetter = vi.fn();
    render(<MemoForm {...base} letter={letter} onOpenLetter={onOpenLetter} />);

    await userEvent.click(
      screen.getByRole("button", { name: "歩かない日はさみしい 種田山頭火" }),
    );

    expect(onOpenLetter).toHaveBeenCalledOnce();
  });

  it("手紙を聞いているあいだは、一言を見せずに場所だけ取っておく", () => {
    render(<MemoForm {...base} word="いま、本当はどうしたい？" />);

    expect(screen.getByText("いま、本当はどうしたい？")).toHaveClass(
      "is-waiting",
    );
    expect(
      screen.queryByRole("button", { name: /種田山頭火/ }),
    ).not.toBeInTheDocument();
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
