import { useEffect, useState } from "react";

// 落ちる葉の絵。24×24の目盛りで、葉と軸を描く
const LEAVES = {
  // 銀杏。扇の形で、上の真ん中が少し切れ込む
  ginkgo: {
    color: "#d9a93a",
    shape:
      "M12 21C8.6 16.2 3.6 12.8 2.4 7.4C5.2 4.6 9.2 3.6 11.4 6.2L12 8L12.6 6.2C14.8 3.6 18.8 4.6 21.6 7.4C20.4 12.8 15.4 16.2 12 21Z",
    stemColor: "#b98a2a",
    stem: "M12 21L12.5 23.6",
  },
  // 紅葉。先のとがった葉
  momiji: {
    color: "#c4603a",
    shape:
      "M12 1.5L13.6 7.2L18.6 4.2L16.4 9.6L22.2 9.8L17.6 13.2L20.4 17.6L14.6 15.8L12 21L9.4 15.8L3.6 17.6L6.4 13.2L1.8 9.8L7.6 9.6L5.4 4.2L10.4 7.2Z",
    stemColor: "#a24e2e",
    stem: "M12 15L12 23.2",
  },
};

// 落ちる葉1枚。左右どちらの余白の、どこから、何秒かけて落ちるか
type Fall = {
  side: "left" | "right";
  x: number; // 横の位置。0が画面の端、1が本文の際
  y: number; // 落ち始める高さ。0が下、1が上
  seconds: number; // 落ちきるまでの秒数
  kind: keyof typeof LEAVES;
};

// 次の1枚までの待ち時間(ミリ秒)。夜の書斎の流れ星と同じく、1~3分に1枚だけ落ちる
const MIN_WAIT = 60_000;
const MAX_WAIT = 180_000;

// 落ちる葉を1枚決める。落ちるたびに違う所がいいので、Math.random()を使う
function makeFall(): Fall {
  return {
    side: Math.random() < 0.5 ? "left" : "right",
    // 余白の外寄りから、真ん中を少し過ぎたあたりまで。揺れても本文の際まで行かない
    x: 0.15 + Math.random() * 0.55,
    // 空の上の方から落ち始める
    y: 0.82 + Math.random() * 0.1,
    // 9~12秒かけて、ゆっくり落ちる
    seconds: 9 + Math.random() * 3,
    // 銀杏が多めで、ときどき紅葉
    kind: Math.random() < 0.6 ? "ginkgo" : "momiji",
  };
}

// 葉1枚の絵
function Leaf({ kind }: { kind: Fall["kind"] }) {
  const leaf = LEAVES[kind];
  return (
    <svg viewBox="0 0 24 24">
      <path d={leaf.shape} fill={leaf.color} />
      <path
        d={leaf.stem}
        stroke={leaf.stemColor}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 昼の縁側の余白に、ときどき銀杏や紅葉が1枚、揺れながら落ちる。
// 飾りなので、読み上げには出さない
export function FallingLeaf() {
  // 落ちている葉。落ちていないときはnull
  const [fall, setFall] = useState<Fall | null>(null);

  // 葉が落ちていない間、次の1枚を待つ
  useEffect(() => {
    if (fall) return;
    // 動きを減らす設定の人には、落とさない
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wait = MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT);
    const timer = setTimeout(() => setFall(makeFall()), wait);
    // 昼の縁側を出たら、待つのをやめる
    return () => clearTimeout(timer);
  }, [fall]);

  return (
    <div className="sky" aria-hidden="true">
      {fall && (
        <span
          className="fall"
          style={{
            [fall.side]: `calc(var(--gutter) * ${fall.x})`,
            bottom: `calc(var(--height) * ${fall.y})`,
            animationDuration: `${fall.seconds}s`,
          }}
          // 落ちきったら消す。消えると、また次の1枚を待ち始める
          onAnimationEnd={() => setFall(null)}
        >
          <Leaf kind={fall.kind} />
        </span>
      )}
    </div>
  );
}
