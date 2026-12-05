import { makeStars } from "./stars";

// 光の粒の置き場所は、夜の書斎の星と同じ作り方で決める
const MOTES = makeStars(40);

// 霧の森の光。光の中を舞う粒。飾りなので、読み上げには出さない
export function ForestLight() {
  // 光の筋も並べるので、<>で包む
  return (
    <>
      {/* 光の粒は、星と同じく本文に重ねない。PCは左右の余白、スマホは文章の下 */}
      <div className="sky" aria-hidden="true">
        {MOTES.map((mote, i) => (
          <span
            key={i}
            className="mote"
            style={{
              [mote.side]: `calc(var(--gutter) * ${mote.x})`,
              bottom: `calc(var(--height) * ${mote.y})`,
              // 星より少し大きい。光を受けて見える粒
              width: mote.size + 1,
              height: mote.size + 1,
              // 大きい粒は近くにあるので、速く昇る
              animationDuration: `${30 - mote.size * 4}s`,
              // 粒ごとに、昇る途中から始める
              animationDelay: `${mote.delay * 3}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}
