import type { Editor } from "@tiptap/react";
import type { Letter } from "./letterApi";

// 返事を書く。今日の日記の一番上に手紙を引いて、そのすぐ下の行から書き始める
export function writeReply(editor: Editor, letter: Letter) {
  // 引用の中身は、本文の段落と、最後に書いた人と作品の1行
  const lines = [...letter.body, `——${letter.author}『${letter.work}』`];
  const quote = {
    type: "blockquote",
    content: lines.map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  };

  editor
    .chain()
    // 位置0(一番上)に、引用と空の行を足す。足し終わると、カーソルは空の行に入る
    .insertContentAt(0, [quote, { type: "paragraph" }])
    .focus()
    .run();
}
