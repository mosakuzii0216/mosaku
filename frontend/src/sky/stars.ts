// 星1つ。左右どちらの余白の、どこに、どれくらいの大きさで置くか
export type Star = {
  side: "left" | "right";
  x: number; // 横の位置。0が画面の端、1が本文の際
  y: number; // 縦の位置。0が下、1が上
  size: number; // 直径(px)
  delay: number; // またたきのずれ(秒)
};

// 番号から決まる、バラバラに見える数(0以上1未満)
// Math.random()と違って、同じ番号ならいつも同じ数になる
function scatter(n: number): number {
  const x = Math.sin(n) * 10000;
  return x - Math.floor(x); // 小数点より下だけを残す
}

// 星をcount個ちりばめる。開き直しても、同じ夜空になる
export function makeStars(count: number): Star[] {
  return Array.from({ length: count }, (_, i) => ({
    side: i % 2 === 0 ? "left" : "right",
    x: scatter(i + 1) * 0.9,
    y: scatter(i + 101),
    // 2乗すると小さい数になるので、1pxの星が多くなり、3pxの星がたまに混ざる
    size: 1 + Math.floor(scatter(i + 201) ** 2 * 3),
    // マイナスにすると、またたきの途中から始まる
    delay: scatter(i + 301) * -8,
  }));
}
