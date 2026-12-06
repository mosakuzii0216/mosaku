import type { EditorView } from "@tiptap/pm/view";

// 目の高さ。画面の上から3分の2のところ
const EYE = 2 / 3;

// 書いている行が目の高さより下へ沈んだら、沈んだ分だけ画面を送る
// 送ったらtrue。沈んでいなければfalseを返して、いつもの送り方に任せる
export function keepAtEye(view: EditorView) {
  // 書いている所(カーソル)の位置
  const caret = view.coordsAtPos(view.state.selection.head);
  // スマホでキーボードが出ているときは、その上に見えている高さで測る
  const height = window.visualViewport?.height ?? window.innerHeight;
  const sunk = caret.bottom - height * EYE;
  if (sunk <= 0) return false;
  window.scrollBy(0, sunk);
  return true;
}
