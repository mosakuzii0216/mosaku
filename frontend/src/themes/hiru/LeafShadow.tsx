import { drawLeaves } from "./leaves";

// 影の絵は、最初に1回だけ描く。開き直しても、同じ枝と葉になる
const LEAVES = drawLeaves();

// 昼の縁側の、障子に映る葉の影。縁側の外の紅葉の枝が映る。
// 飾りなので、読み上げには出さない
export function LeafShadow() {
  return (
    <div className="leaves" aria-hidden="true">
      {/* 奥の枝。ぼやけて、薄い */}
      <div className="leaves-far">
        <div
          className="bough"
          style={{ backgroundImage: LEAVES.far.picture }}
        />
      </div>
      {/* 手前の枝3本。小枝の先に、葉のかたまりが付く */}
      <div className="leaves-near">
        {LEAVES.near.map((bough, i) => (
          <div
            key={i}
            className="bough"
            style={{ backgroundImage: bough.picture }}
          >
            {bough.twigs.map((twig, j) => (
              <span
                key={j}
                className="twig"
                style={{
                  backgroundImage: twig.picture,
                  left: twig.left,
                  top: twig.top,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
