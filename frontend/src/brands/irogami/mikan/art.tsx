import type { Art, Cut } from "../Papers";
import { Ball, Flower, Leaf, Slice, Slices, Waves } from "../shapes";

// 輪切りのみかん。はじめは空の輪で、9字くらいで1房入る
const wheel = (x: number, y: number, r: number): Cut[] => [
  { paper: 1, x, y, shape: <Ball r={r} />, from: "swell" },
  { paper: 6, x, y, shape: <Ball r={r * 0.9} />, from: "swell", isFlat: true },
  ...Array.from({ length: 9 }, (_, i) => ({
    paper: i % 2 ? 1 : 2,
    x,
    y,
    turn: i * 40,
    shape: <Slice r={r} />,
    from: "swell" as const,
    letters: 4 + i * 9,
    isFlat: true,
    isTurning: true,
  })),
];

// すみに少しだけ見える、もう1つの輪切り。こちらは、はじめから全部入っている
const piece = (x: number, y: number, r: number): Cut[] => [
  { paper: 5, x, y, shape: <Ball r={r} /> },
  { paper: 6, x, y, shape: <Ball r={r * 0.88} />, isFlat: true },
  { paper: 5, x, y, shape: <Slices r={r} count={10} />, isFlat: true },
];

const bloom = (x: number, y: number, r: number, sentences: number): Cut => ({
  paper: 6,
  x,
  y,
  shape: (
    <>
      <Flower r={r} petals={5} fat={0.36} />
      <circle r={r * 0.3} fill="var(--paper-2)" />
    </>
  ),
  from: "swell",
  sentences,
});

const leaf = (
  x: number,
  y: number,
  size: number,
  turn: number,
  sentences: number,
): Cut => ({
  paper: 4,
  x,
  y,
  turn,
  shape: <Leaf size={size} />,
  from: "swell",
  sentences,
});

export const ART: Art = {
  pc: {
    viewBox: "0 0 160 90",
    cuts: [
      ...piece(16, 86, 17),
      {
        paper: 3,
        y: 85.5,
        shape: <Waves width={20} height={8} />,
        from: "rise",
      },
      leaf(147, 25, 14, -28, 1),
      ...wheel(149, 51, 27),
      bloom(26, 24, 6.4, 2),
      leaf(14, 44, 11, -20, 3),
      bloom(126, 82, 4.6, 3),
    ],
  },
  // 葉の先までおさまるように、少し引いて見る
  phone: {
    viewBox: "-6 107 113 93",
    cuts: [
      ...piece(8, 192, 21),
      {
        paper: 3,
        y: 191,
        shape: <Waves width={25} height={12} />,
        from: "rise",
      },
      leaf(64, 121, 17, -28, 1),
      ...wheel(63, 155, 34),
      bloom(20, 138, 9, 2),
      leaf(27, 160, 13, 200, 3),
      bloom(91, 189, 7, 3),
    ],
  },
};
