import { useEffect, useState } from "react";
import {
  makeShootingStar,
  makeStars,
  type ShootingStar,
} from "../../sky/stars";

// 画面を開き直しても変わらないように、一度だけ作る
const STARS = makeStars(40);

// 次の流れ星までの待ち時間(ミリ秒)。1~3分に1つだけ流れる
const MIN_WAIT = 60_000;
const MAX_WAIT = 180_000;

// 夜の書斎の星。飾りなので、読み上げには出さない
export function NightSky() {
  // 流れている流れ星。流れていないときはnull
  const [shooting, setShooting] = useState<ShootingStar | null>(null);

  // 流れ星が無い間、次の1つを待つ
  useEffect(() => {
    if (shooting) return;
    // 動きを減らす設定の人には、流さない
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wait = MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT);
    const timer = setTimeout(() => setShooting(makeShootingStar()), wait);
    // 夜の書斎を出たら、待つのをやめる
    return () => clearTimeout(timer);
  }, [shooting]);

  return (
    <div className="sky" aria-hidden="true">
      {STARS.map((star, i) => (
        <span
          key={i}
          className="star"
          style={{
            [star.side]: `calc(var(--gutter) * ${star.x})`,
            bottom: `calc(var(--height) * ${star.y})`,
            width: star.size,
            height: star.size,
            // 大きな星ほど明るい
            opacity: (star.size + 1) / 4,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
      {shooting && (
        <span
          className="shooting-star"
          style={{
            // 線の長さ(120px)の分を引いて、本文の際を超えないようにする
            [shooting.side]: `calc((var(--gutter) - 120px) * ${shooting.x})`,
            bottom: `calc(var(--height) * ${shooting.y})`,
            rotate: `${shooting.angle}deg`,
          }}
          // 流れ終わったら消す。消えると、また次の1つを持ち始める
          onAnimationEnd={() => setShooting(null)}
        />
      )}
    </div>
  );
}
