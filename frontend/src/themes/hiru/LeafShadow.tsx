import type { CSSProperties } from "react";
import { drawLeaves, type Bough } from "./leaves";

// 影の絵は、最初に1回だけ描く。開き直しても、同じ枝と葉になる
const LEAVES = drawLeaves();

// 枝1本の置き方。風で揺れる中心と、しなりやすさ(--bend)と、風を受ける遅れ
const boughStyle = (bough: Bough) =>
  ({
    backgroundImage: bough.picture,
    transformOrigin: `${bough.origin[0]}px ${bough.origin[1]}px`,
    "--bend": bough.bend,
    animationDelay: `${bough.delay}s`,
  }) as CSSProperties;

// 昼の縁側の、障子に映る葉の影。縁側の外の紅葉の枝が、風に揺れる。
// 飾りなので、読み上げには出さない
export function LeafShadow() {
  return (
    <div className="leaves" aria-hidden="true">
      {/* 奥の枝。ぼやけて、薄い */}
      <div className="leaves-far">
        <div className="bough" style={boughStyle(LEAVES.far)} />
      </div>
      {/* 手前の枝3本。小枝の先の葉のかたまりは、枝といっしょに揺れながら、いつも細かくそよぐ */}
      <div className="leaves-near">
        {LEAVES.near.map((bough, i) => (
          <div key={i} className="bough" style={boughStyle(bough)}>
            {bough.twigs.map((twig, j) => (
              <span
                key={j}
                className="twig"
                style={
                  {
                    backgroundImage: twig.picture,
                    left: twig.left,
                    top: twig.top,
                    transformOrigin: `${twig.origin[0]}px ${twig.origin[1]}px`,
                    "--swing": `${twig.swing}deg`,
                    // そよぎと、明るさの揺らぎ。明るさは、そよぎの1.7倍ゆっくり
                    animationDuration: `${twig.seconds}s, ${(twig.seconds * 1.7).toFixed(2)}s`,
                    animationDelay: `${twig.delays[0]}s, ${twig.delays[1]}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
