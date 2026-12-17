import { describe, it, expect, afterEach } from "vitest";
import { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { writeReply } from "./writeReply";
import type { Letter } from "./letterApi";

const letter: Letter = {
  id: "santoka-1020",
  monthDay: "10-20",
  title: "歩かない日はさみしい",
  author: "種田山頭火",
  work: "行乞記",
  dateLine: "十月廿日　晴、曇、雨、そして晴",
  body: ["歩かない日はさみしい、飲まない日はさみしい、……", "……"],
};

// 引いた手紙。本文の段落のあとに、書いた人と作品の1行
const quote =
  "<blockquote><p>歩かない日はさみしい、飲まない日はさみしい、……</p><p>……</p><p>——種田山頭火『行乞記』</p></blockquote>";

let editor: Editor;
const open = (content: string) => {
  editor = new Editor({ extensions: [StarterKit], content });
  return editor;
};

afterEach(() => editor.destroy());

// カーソルのいる行が、上から何番目のかたまりか(0から)と、その行の字
const cursor = () => {
  const { $from } = editor.state.selection;
  return { index: $from.index(0), text: $from.parent.textContent };
};

describe("writeReply", () => {
  it("白紙の日記では、いちばん上に手紙を引いて、すぐ下の空の行から書き始める", () => {
    writeReply(open("<p></p>"), letter);

    // はじめからあった空の行は、返事の行の下にそのまま残る
    expect(editor.getHTML()).toBe(`${quote}<p></p><p></p>`);
    expect(cursor()).toEqual({ index: 1, text: "" });
  });

  it("書いてある日記でも、手紙はいちばん上。書いてあった文は、返事の行の下に残る", () => {
    writeReply(open("<p>朝、少し歩いた</p>"), letter);

    expect(editor.getHTML()).toBe(`${quote}<p></p><p>朝、少し歩いた</p>`);
    expect(cursor()).toEqual({ index: 1, text: "" });
  });

  it("いちばん上に前の引用があっても、その中には入れない", () => {
    writeReply(
      open("<blockquote><p>前の手紙</p></blockquote><p>前の返事</p>"),
      letter,
    );

    expect(editor.getHTML()).toBe(
      `${quote}<p></p><blockquote><p>前の手紙</p></blockquote><p>前の返事</p>`,
    );
    expect(cursor()).toEqual({ index: 1, text: "" });
  });
});
