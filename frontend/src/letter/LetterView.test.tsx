import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LetterView } from "./LetterView";
import type { Letter } from "./letterApi";

const letter: Letter = {
  id: "santoka-1020",
  monthDay: "10-20",
  title: "歩かない日はさみしい",
  author: "種田山頭火",
  work: "行乞記",
  dateLine: "十月廿日　晴、曇、雨、そして晴",
  body: [
    "歩かない日はさみしい、飲まない日はさみしい、……",
    "ひとりで歩き、ひとりで飲み、……",
  ],
};

describe("LetterView", () => {
  it("日付の行、本文、書いた人と作品の順に出す", () => {
    const { container } = render(
      <LetterView letter={letter} onReply={() => {}} />,
    );

    const lines = [
      "十月廿日　晴、曇、雨、そして晴",
      "歩かない日はさみしい、飲まない日はさみしい、……",
      "ひとりで歩き、ひとりで飲み、……",
      "種田山頭火『行乞記』",
    ];
    // 本文は段落ごとに分けて、1行ずつ出す
    expect(
      [...container.querySelectorAll("p")].map((p) => p.textContent),
    ).toEqual(lines);
  });

  it("タイトルは出さない。封筒で見たタイトルは、本文の中にあるから", () => {
    render(<LetterView letter={letter} onReply={() => {}} />);

    expect(screen.queryByText("歩かない日はさみしい")).not.toBeInTheDocument();
  });

  it("「返事を書く」を押すと、onReplyが呼ばれる", async () => {
    const onReply = vi.fn();
    render(<LetterView letter={letter} onReply={onReply} />);

    await userEvent.click(screen.getByRole("button", { name: "返事を書く" }));

    expect(onReply).toHaveBeenCalledOnce();
  });
});
