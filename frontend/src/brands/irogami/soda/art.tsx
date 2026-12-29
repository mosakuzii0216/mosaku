import type { Art, Cut } from "../Papers";
import { Ball, Swell } from "../shapes";
import { Cherry, Cream, Lemon, Straw } from "./shapes";

// 泡。8字ごとに1つ、のぼってくる
const bubbles = (spots: [number, number, number, number][]): Cut[] =>
  spots.map(([x, y, r, paper], i) => ({
    paper,
    x,
    y,
    shape: <Ball r={r} />,
    from: "rise",
    letters: 4 + i * 8,
  }));

export const ART: Art = {
  pc: {
    viewBox: "0 0 160 90",
    cuts: [
      {
        paper: 8,
        x: 128,
        y: 78,
        turn: 10,
        shape: <Straw size={48} width={4.6} />,
        from: "drop",
        sentences: 1,
      },
      {
        paper: 6,
        x: 145,
        y: 58,
        shape: <Cream r={9.4} />,
        from: "drop",
        sentences: 1,
      },
      { paper: 5, y: 71, shape: <Swell width={64} height={7} />, from: "rise" },
      {
        paper: 1,
        x: 148,
        y: 42.5,
        shape: <Cherry r={4.8} />,
        from: "drop",
        sentences: 2,
      },
      {
        paper: 2,
        x: 17,
        y: 60,
        turn: -12,
        shape: <Lemon r={11} />,
        from: "drop",
        sentences: 3,
        isFlat: true,
      },
      {
        paper: 4,
        y: 77,
        shape: <Swell width={48} height={6} />,
        from: "rise",
        letters: 12,
      },
      {
        paper: 3,
        y: 82.5,
        shape: <Swell width={56} height={6} />,
        from: "rise",
        letters: 32,
      },
      {
        paper: 7,
        y: 87.5,
        shape: <Swell width={42} height={5} />,
        from: "rise",
        letters: 56,
      },
      ...bubbles([
        [30, 40, 1.9, 7],
        [12, 34, 1.5, 3],
        [36, 76, 1.8, 7],
        [24, 22, 2.4, 7],
        [102, 83, 2.2, 6],
        [152, 24, 1.8, 7],
        [60, 82, 1.7, 6],
        [134, 18, 1.4, 3],
      ]),
    ],
  },
  // さくらんぼの軸までおさまるように、少し引いて見る
  phone: {
    viewBox: "-17 94 134 106",
    cuts: [
      {
        paper: 8,
        x: 45,
        y: 176,
        turn: 11,
        shape: <Straw size={62} width={6.4} />,
        from: "drop",
        sentences: 1,
      },
      {
        paper: 6,
        x: 71,
        y: 139,
        shape: <Cream r={13} />,
        from: "drop",
        sentences: 1,
      },
      {
        paper: 5,
        y: 150,
        shape: <Swell width={80} height={10} />,
        from: "rise",
      },
      {
        paper: 1,
        x: 76,
        y: 118,
        shape: <Cherry r={6.6} />,
        from: "drop",
        sentences: 2,
      },
      {
        paper: 2,
        x: 17,
        y: 146,
        turn: -12,
        shape: <Lemon r={12.5} />,
        from: "drop",
        sentences: 3,
        isFlat: true,
      },
      {
        paper: 4,
        y: 162,
        shape: <Swell width={46} height={8} />,
        from: "rise",
        letters: 12,
      },
      {
        paper: 3,
        y: 175,
        shape: <Swell width={54} height={8} />,
        from: "rise",
        letters: 32,
      },
      {
        paper: 7,
        y: 188,
        shape: <Swell width={40} height={7} />,
        from: "rise",
        letters: 56,
      },
      ...bubbles([
        [30, 119, 2.6, 7],
        [22, 171, 2.2, 6],
        [57, 160, 3, 7],
        [0, 124, 1.8, 3],
        [84, 172, 3.4, 6],
        [40, 184, 2.4, 6],
        [104, 124, 2, 3],
        [66, 182, 2, 6],
      ]),
    ],
  },
};
