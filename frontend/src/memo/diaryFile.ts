import { generateHTML, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { Tag } from "../tag/tagApi";
import { tagsOf } from "../tag/tagsOf";
import { dayKey } from "./mapDays";
import type { Memo } from "./types";

// 開いたときの見た目。外から何も読み込まないので、電波が無くても、このアプリが無くなっても読める
const STYLE = `
  :root { color-scheme: light dark; }
  body { max-width: 40em; margin: 0 auto; padding: 2em 1em; line-height: 1.9; }
  article { margin-bottom: 5em; }
  time, .tags { font-size: 0.85em; opacity: 0.7; }
  h1, h2, h3 { margin: 0.4em 0; line-height: 1.5; }
  h1 { font-size: 1.5em; }
  h2 { font-size: 1.25em; }
  h3 { font-size: 1.1em; }
  p { margin: 0 0 0.5em; white-space: pre-wrap; }
  p:empty::before { content: "\\00a0"; }
`;

// タイトルやタグに<や&があっても、HTMLの印ではなく、そのままの文字で出す
const escapeHtml = (text: string) =>
  text.replace(/[&<>]/g, (char) => `&#${char.charCodeAt(0)};`);

function bodyOf(memo: Memo): string {
  try {
    return generateHTML(memo.content as JSONContent, [StarterKit]);
  } catch {
    // 形を読めない日記が1つあっても、ほかの日記まで止めない。文だけを残す
    return `<p>${escapeHtml(memo.contentText ?? "")}</p>`;
  }
}

function article(memo: Memo, tags: Tag[]): string {
  const date = new Date(memo.createdAt).toLocaleString("ja-JP", {
    dateStyle: "full",
    timeStyle: "short",
  });
  const names = tagsOf(tags, memo.id).map((tag) => `#${escapeHtml(tag.name)}`);
  return [
    "<article>",
    `<time>${date}</time>`,
    memo.title && `<h1>${escapeHtml(memo.title)}</h1>`,
    names.length > 0 && `<p class="tags">${names.join(" ")}</p>`,
    bodyOf(memo),
    "</article>",
  ]
    .filter(Boolean)
    .join("\n");
}

// 日記を全部、1つのHTMLにする。本のように、古い順に並べる
export function diaryHtml(memos: Memo[], tags: Tag[]): string {
  const articles = [...memos]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((memo) => article(memo, tags));
  return `<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>日記</title>
<style>${STYLE}</style>
${articles.join("\n\n")}
</html>
`;
}

// 日記を全部、1つのファイルにして端末に保存する
export function downloadDiaries(memos: Memo[], tags: Tag[]): void {
  const file = new Blob([diaryHtml(memos, tags)], { type: "text/html" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `日記-${dayKey(new Date())}.html`;
  link.click();
  // 保存が始まる前に消すと失敗するブラウザがあるので、少し待ってから片付ける
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
