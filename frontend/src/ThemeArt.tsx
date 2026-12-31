import type { ComponentType } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { themeOf, type Theme } from "./theme";

type Props = { theme: Theme; editor: Editor | null };

// テーマごとに、本文の奥で動くもの(星・光の粒・灯台など)。
// 書いた字で絵が変わるテーマのために、本文の字を渡す。使わないテーマは、受け取らなくていい
export function ThemeArt({ theme, editor }: Props) {
  const text = useEditorState({
    editor,
    selector: ({ editor }) => editor?.getText({ blockSeparator: "\n" }) ?? "",
  });
  // 動きの無いテーマはnull
  const Motion: ComponentType<{ text: string }> | null = themeOf(theme).Motion;
  return Motion && <Motion text={text ?? ""} />;
}
