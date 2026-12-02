import { makeStars } from "./stars";

// 画面を開き直しても変わらないように、一度だけ作る
const STARS = makeStars(40);

// 夜の書斎の星。飾りなので、読み上げには出さない
export function NightSky() {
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
    </div>
  );
}
