import { makeStars } from "../../sky/stars";

// 明けがたの星。夜の書斎の星と同じ作り方で、数を減らして16個。
// 空の下の方は、もう紅が差していて星が見えないので、上から半分に寄せる。
// 画面を開き直しても変わらないように、一度だけ作る
const STARS = makeStars(16).map((star) => ({
  ...star,
  // 0が下、1が上
  y: 0.97 - star.y * 0.44,
}));

// 星が消える順。暗い(小さい)星から消えて、明るい星が最後まで残る
const FADE_ORDER = [...STARS].sort((a, b) => a.size - b.size);

// 星が消え始めるまでの秒数。開いてから2分で1つ目が消え始め、28秒ごとに次の星が続く。
// 1つが消えるのに60秒かかる(asa.cssの.dawn-star)ので、最後の星は9分から消え始めて、
// 夜が明けきる10分(asa.cssの.dawn)には、星は全部消えている
const waitOf = (star: (typeof STARS)[number]) =>
  120 + FADE_ORDER.indexOf(star) * 28;

// 暁の丘の空。開いたときは日の出前で、星が残っている。
// 書いているうちに、地平の紅が広がり、星が1つずつ消えていく。
// 飾りなので、読み上げには出さない
export function DawnSky() {
  return (
    <>
      {/* 明けていく空。本文の奥に、画面いっぱいに重ねる */}
      <div className="dawn" aria-hidden="true" />
      {/* 星は本文に重ねない。PCは左右の余白、スマホは文章の下 */}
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
              animationDelay: `${waitOf(star)}s`,
            }}
          >
            {/* 星の光。外の箱ごと明けがたに消えて、中の光はまたたく */}
            <span
              style={{
                // 大きな星ほど明るい
                opacity: (star.size + 1) / 4,
                animationDelay: `${star.delay}s`,
              }}
            />
          </span>
        ))}
      </div>
    </>
  );
}
