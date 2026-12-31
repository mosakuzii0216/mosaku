// 書いたもの
export type Written = { title: string; content: unknown };

// 日記の中身(タイトルと本文)の指紋。同じ中身なら同じ、1字でも違えば違う短い文字になる
// 自分が送った中身と、サーバにある中身が同じかを、これで見分ける
export function fingerprint({ title, content }: Written): string {
  // DBに入れるとキーの並びが変わるので、並べ直してから文字にする
  const text = JSON.stringify([title, content], (_key, value: unknown) =>
    value !== null && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(
          // キーだけでくらべる。中身まで文字に変えようとすると、変えられないものがあって止まる
          Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : value,
  );
  // FNV-1a。1字ずつ混ぜて、1つの数にまとめる。昔からよく使われている計算
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  // たまたま同じ数になっても見分けられるように、長さも付ける
  return `${(hash >>> 0).toString(36)}-${text.length}`;
}
