import type { CSSProperties, ReactNode } from "react";
import { usePhone } from "../usePhone";
import { endsOf } from "../words";

// 切った紙1枚。あとに書いたものほど、手前に貼る
export type Cut = {
  // 紙の色。CSSの--paper-1〜8の、何番か
  paper: number;
  shape: ReactNode;
  x?: number;
  y?: number;
  // 傾き
  turn?: number;
  // 出てくるときの動き。伸びる・せり上がる・ふくらむ・落ちてくる
  from?: "grow" | "rise" | "swell" | "drop";
  // 何字・何文で出るか。書かなければ、はじめから出ている
  letters?: number;
  sentences?: number;
  // ほかの紙に貼り付いているもの。影を付けない
  isFlat?: boolean;
  // spinに合わせて回るもの
  isTurning?: boolean;
};

export type Art = Record<"pc" | "phone", { viewBox: string; cuts: Cut[] }>;

type Props = {
  text: string;
  art: Art;
  // isTurningの紙を、何度回すか
  spin?: number;
};

// 本文の奥の、切り絵。書いた字数と文の数で、紙が増える。飾りなので、読み上げには出さない
export function Papers({ text, art, spin = 0 }: Props) {
  const { viewBox, cuts } = usePhone() ? art.phone : art.pc;
  const sentences = endsOf(text).length;

  return (
    <div
      className="sky papers"
      style={{ "--paper-turn": `${spin}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox={viewBox}>
        {cuts.map((cut, i) => {
          const { x = 0, y = 0, turn = 0, from = "grow", shape } = cut;
          const isOn =
            text.length >= (cut.letters ?? 0) &&
            sentences >= (cut.sentences ?? 0);
          const color = `var(--paper-${cut.paper})`;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className={cut.isTurning ? "paper-turning" : undefined}>
                <g transform={`rotate(${turn})`} fill={color} color={color}>
                  <g className={`paper paper-${from}${isOn ? " is-on" : ""}`}>
                    {/* 影は、紙が傾いていても、いつも真下に落とす */}
                    {!cut.isFlat && (
                      <g
                        className="paper-shadow"
                        transform={`rotate(${-turn}) translate(0.5 0.9) rotate(${turn})`}
                      >
                        {shape}
                      </g>
                    )}
                    {shape}
                  </g>
                </g>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
