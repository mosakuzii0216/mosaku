// 絵が仕上がるまでの字数。原稿用紙1枚ぶん
export const FULL = 400;

// 文の終わりが、何字目か。「。」が続いても、改行が重なっても、1つと数える
export const endsOf = (text: string) =>
  [...text.matchAll(/[。！？!?\n]+/g)]
    .map((match) => match.index)
    .filter((at) => at > 0);

// 動きを減らす設定の人には、動かさずに、着いた絵だけを見せる
export const isStill = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
