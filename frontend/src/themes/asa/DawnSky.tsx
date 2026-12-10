import { makeStars } from "../../sky/stars";

// 明けがたの星。夜の書斎の星と同じ作り方で、数を減らして16個。
// 空の下の方は、もう紅が差していて星が見えないので、上から半分に寄せる。
// 画面を開き直しても変わらないように、一度だけ作る
const STARS = makeStars(16).map((star) => ({
  ...star,
  // 0が下、1が上
  y: 0.97 - star.y * 0.44,
}));

// 暁の丘の空。日の出前の空に、星がまだ残っている。飾りなので、読み上げには出さない
export function DawnSky() {
  return (
    <div className="sky" aria-hidden="true">
      {STARS.map((star, i) => (
        <span
          key={i}
          className="dawn-star"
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
