import type { Art, Cut } from "../Papers";
import { Ball, Dome, Flower, Leaf, Sprig, Waves } from "../shapes";

// 粒は、上から4・3・2・1と並べる。実る順は、ばらばらにする
const ORDER = [1, 5, 2, 0, 7, 4, 3, 8, 6, 9];
const PAPERS = [8, 7, 8, 7, 7, 5, 7, 8, 7, 8];

// 8字くらいで、1粒
function bunch(x: number, y: number, r: number): Cut[] {
  const spots = [4, 3, 2, 1].flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => ({
      x: x + (i - (count - 1) / 2) * r * 1.9,
      y: y + row * r * 1.66,
    })),
  );
  return ORDER.map((spot, i) => ({
    ...spots[spot],
    paper: PAPERS[spot],
    shape: <Ball r={r} />,
    from: "swell",
    letters: i * 8 + 2,
  }));
}

export const ART: Art = {
  pc: {
    viewBox: "0 0 160 90",
    cuts: [
      { paper: 2, x: 146, y: 56, shape: <Ball r={24} /> },
      {
        paper: 3,
        x: 15,
        y: 93,
        turn: -6,
        shape: <Sprig size={44} leaves={5} width={5} />,
        sentences: 1,
      },
      {
        paper: 1,
        y: 85,
        shape: <Waves width={13} height={7.5} />,
        from: "rise",
      },
      { paper: 5, x: 34, y: 91.5, shape: <Dome r={12} /> },
      {
        paper: 3,
        x: 142,
        y: 34,
        turn: -24,
        shape: <Leaf size={10.5} />,
        letters: 1,
      },
      ...bunch(141.5, 42, 4.3),
      {
        paper: 4,
        x: 129,
        y: 93,
        turn: -8,
        shape: <Sprig size={22} leaves={4} width={3.4} />,
        sentences: 3,
      },
      {
        paper: 6,
        x: 25,
        y: 22,
        shape: <Flower r={7} petals={7} />,
        sentences: 2,
      },
    ],
  },
  phone: {
    viewBox: "0 118 100 82",
    cuts: [
      { paper: 2, x: 68, y: 160, shape: <Ball r={31} /> },
      {
        paper: 3,
        x: 17,
        y: 202,
        turn: -7,
        shape: <Sprig size={58} leaves={5} width={6.4} />,
        sentences: 1,
      },
      {
        paper: 1,
        y: 189,
        shape: <Waves width={17} height={11} />,
        from: "rise",
      },
      { paper: 5, x: 42, y: 202, shape: <Dome r={17} /> },
      {
        paper: 3,
        x: 68,
        y: 132,
        turn: -24,
        shape: <Leaf size={15} />,
        letters: 1,
      },
      ...bunch(67, 142, 6.1),
      {
        paper: 4,
        x: 89,
        y: 203,
        turn: 9,
        shape: <Sprig size={34} leaves={4} width={4.8} />,
        sentences: 3,
      },
      {
        paper: 6,
        x: 30,
        y: 128,
        shape: <Flower r={8.5} petals={7} />,
        sentences: 2,
      },
    ],
  },
};
