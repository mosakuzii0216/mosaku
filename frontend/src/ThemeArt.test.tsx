import { describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ThemeArt } from "./ThemeArt";

// どのテーマを選んでも、受け取った字をそのまま出す絵にする
vi.mock("./theme", () => ({
  themeOf: () => ({
    Motion: ({ text }: { text: string }) => <p data-testid="art">{text}</p>,
  }),
}));

describe("ThemeArt", () => {
  it("本文に書いた字を、書くたびに絵へ渡す", () => {
    const editor = new Editor({
      extensions: [StarterKit],
      content: "<p>朝だ。</p>",
    });
    render(<ThemeArt theme="mori" editor={editor} />);
    expect(screen.getByTestId("art")).toHaveTextContent("朝だ。");

    act(() => {
      editor.commands.insertContentAt(
        editor.state.doc.content.size - 1,
        "眠い",
      );
    });

    expect(screen.getByTestId("art")).toHaveTextContent("朝だ。眠い");
  });

  it("エディタの用意ができる前は、白紙として渡す", () => {
    render(<ThemeArt theme="mori" editor={null} />);

    expect(screen.getByTestId("art")).toBeEmptyDOMElement();
  });
});
