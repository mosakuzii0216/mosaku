// 昼の縁側の、障子に映る葉の影の絵。縁側の外の紅葉の枝を、枝ごと・葉のかたまりごとに描く。
// 絵は480×340の目盛りで描いて、1.5倍(720×510px)で置く
const SCALE = 1.5;

// 影の色。焦げ茶を薄く重ねると、障子に落ちた影に見える
const SHADE = "#5a3f22";

type Point = [number, number];

// 紅葉の枝1本。付け根(from)から、viaへ引っぱられるように曲がって、枝先(to)へ伸びる。
// bendはしなりやすさ(1が並)、delayは風を受けるのが遅れる秒数
type Branch = {
  from: Point;
  via: Point;
  to: Point;
  bend: number;
  delay: number;
};

// 手前の枝3本。目盛りの外(マイナス)の付け根から、障子の中へ伸びる
const BRANCHES: Branch[] = [
  { from: [-20, -10], via: [170, 120], to: [330, 170], bend: 1, delay: 0 },
  { from: [-20, 90], via: [140, 170], to: [290, 290], bend: 0.8, delay: 0.3 },
  { from: [60, -20], via: [210, 60], to: [430, 90], bend: 1.25, delay: 0.7 },
];

// 風で揺れる中心は、枝の付け根から左へ69px・下へ206px(幹のあたり)。
// ここを中心に回すと、枝は傾きながら、風下(右下)へ少し流れる
const PIVOT: Point = [-69, 206];

// 葉のかたまりの絵の半径(目盛り)。1.5倍して、150px四方の箱に置く
const TWIG_RADIUS = 50;

// 枝1本。枝と、付け根の近くの葉の絵に、葉のかたまりが付く
export type Bough = {
  picture: string;
  // 風で揺れる中心(px)
  origin: Point;
  bend: number;
  delay: number;
  twigs: Twig[];
};

// 葉のかたまり1つ。枝から出た小枝の先に、葉が5枚集まる
export type Twig = {
  picture: string;
  // 枝の箱の中での置き場所(px)
  left: number;
  top: number;
  // そよぐときの中心(px)。小枝の付け根
  origin: Point;
  // 左右へそよぐ角度(度)と、片道にかける秒数
  swing: number;
  seconds: number;
  // そよぎと明るさの、始まりのずれ(秒)。マイナスにすると、途中から始まる
  delays: [number, number];
};

// 決まった数(seed)から、0以上1未満のバラバラに見える数を順に出す。
// Math.random()と違って、同じseedならいつも同じ順に出るので、開き直しても同じ枝になる
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// 小数をdigits桁にそろえる
const round = (n: number, digits: number) => Number(n.toFixed(digits));

// 枝の上で、付け根からt(0〜1)だけ進んだところ
function along({ from, via, to }: Branch, t: number): Point {
  const s = 1 - t;
  return [
    s * s * from[0] + 2 * s * t * via[0] + t * t * to[0],
    s * s * from[1] + 2 * s * t * via[1] + t * t * to[1],
  ];
}

// 枝や小枝の線。dは線の通り道(SVGのpathの書き方)
const stroke = (d: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${SHADE}" stroke-width="${width}"/>`;

// 枝の線
const branchLine = ({ from, via, to }: Branch) =>
  stroke(`M${from} Q${via} ${to}`, 3);

// 紅葉の葉1枚。5つの葉先と、その間のくぼみを交互に結ぶ。
// x, yが葉の真ん中、sizeが葉先までの長さ(目盛り)、turnが向き(度)
function leaf(
  x: number,
  y: number,
  size: number,
  turn: number,
  next: () => number,
) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const angle = ((-90 + k * 36) * Math.PI) / 180;
    // 偶数番が葉先で、長さを少しずつ変える。奇数番がくぼみ
    const length = k % 2 === 0 ? size * (0.85 + next() * 0.2) : size * 0.42;
    return `${(Math.cos(angle) * length).toFixed(1)},${(Math.sin(angle) * length).toFixed(1)}`;
  });
  return `<polygon transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})" points="${points.join(" ")}"/>`;
}

// 影の絵を、CSSの背景に使える形(data URL)にする。
// viewBoxが絵の範囲(目盛り)、blurがぼかしの強さ
function picture(viewBox: string, shapes: string, blur: number) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<filter id="b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${blur}"/></filter>` +
    `<g filter="url(#b)" fill="${SHADE}">${shapes}</g></svg>`;
  // かっこも%28と%29にしておく。url(...)の中にかっこがあると、読み違えるものがある
  const encoded = encodeURIComponent(svg)
    .replaceAll("(", "%28")
    .replaceAll(")", "%29");
  return `url("data:image/svg+xml,${encoded}")`;
}

// 枝の付け根から、風で揺れる中心を出す
const pivotOf = ({ from }: Branch): Point => [
  from[0] * SCALE + PIVOT[0],
  from[1] * SCALE + PIVOT[1],
];

// 手前の枝1本。i番目の枝は、7 + i * 31をseedにして描く
function nearBough(branch: Branch, i: number): Bough {
  const next = random(7 + i * 31);
  let shapes = branchLine(branch);
  // 付け根の近くの葉4枚。枝といっしょに揺れる
  for (let k = 0; k < 4; k++) {
    const [x, y] = along(branch, 0.1 + next() * 0.25);
    const dx = (next() - 0.5) * 40;
    const dy = (next() - 0.5) * 36;
    const size = 9 + next() * 7;
    shapes += leaf(x + dx, y + dy, size, Math.round(next() * 360), next);
  }

  // 葉のかたまり3つ。枝の真ん中あたりから枝先まで
  const twigs = [0.42, 0.66, 0.9].map((t): Twig => {
    const [bx, by] = along(branch, t);
    // 小枝の先。枝から少し下に垂れる
    const cx = bx + (next() - 0.5) * 30;
    const cy = by + 12 + next() * 14;
    let twig = stroke(
      `M${bx.toFixed(1)} ${by.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}`,
      1.6,
    );
    for (let k = 0; k < 5; k++) {
      const dx = (next() - 0.5) * 44;
      const dy = (next() - 0.5) * 36;
      const size = 9 + next() * 8;
      twig += leaf(cx + dx, cy + dy, size, Math.round(next() * 360), next);
    }

    const [left, top] = [cx - TWIG_RADIUS, cy - TWIG_RADIUS];
    const width = TWIG_RADIUS * 2;
    return {
      picture: picture(
        `${left.toFixed(1)} ${top.toFixed(1)} ${width} ${width}`,
        twig,
        2.2,
      ),
      left: round(left * SCALE, 1),
      top: round(top * SCALE, 1),
      origin: [round((bx - left) * SCALE, 1), round((by - top) * SCALE, 1)],
      swing: round(2.5 + next() * 2.5, 1),
      seconds: round(1.1 + next() * 1.1, 2),
      delays: [round(-next() * 2, 2), round(-next() * 3, 2)],
    };
  });

  return {
    picture: picture("0 0 480 340", shapes, 2.2),
    origin: pivotOf(branch),
    bend: branch.bend,
    delay: branch.delay,
    twigs,
  };
}

// 奥の枝。手前と同じ形の枝に葉を多く付けて、強くぼかす。少し遅れて、小さく揺れる
function farBough(): Bough {
  const next = random(91);
  let shapes = "";
  for (const branch of BRANCHES) {
    shapes += branchLine(branch);
    for (let k = 0; k < 15; k++) {
      const [x, y] = along(branch, next());
      const dx = (next() - 0.5) * 60;
      const dy = (next() - 0.5) * 50;
      const turn = Math.round(next() * 360);
      shapes += leaf(x + dx, y + dy, 9 + next() * 9, turn, next);
    }
  }
  return {
    picture: picture("0 0 480 340", shapes, 5),
    origin: pivotOf(BRANCHES[0]),
    bend: 0.7,
    delay: 1.1,
    twigs: [],
  };
}

// 葉の影を描く。手前の枝3本と、奥の枝1本
export function drawLeaves() {
  return { near: BRANCHES.map(nearBough), far: farBough() };
}
