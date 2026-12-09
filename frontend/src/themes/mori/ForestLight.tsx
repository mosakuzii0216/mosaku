import { makeStars } from "../../sky/stars";

// 光の筋3本。fromからtoが筋の幅(%)、peakが一番明るい所。secondsとdelayが間合い(秒)
const RAYS = [
  { from: 18, peak: 22, to: 27, seconds: 11, delay: -3 },
  { from: 31, peak: 33, to: 36, seconds: 15, delay: -8 },
  { from: 42, peak: 47, to: 53, seconds: 19, delay: -1 },
];

// 光の粒の置き場所は、夜の書斎の星と同じ作り方で決める
const MOTES = makeStars(40);

// 霧の森の光。左上から差す光の筋と、光の中を舞う粒。飾りなので、読み上げには出さない
export function ForestLight() {
  // 光の筋も並べるので、<>で包む
  return (
    <>
      {/* 光の筋は、本文の奥に画面いっぱいに差す */}
      <div className="rays" aria-hidden="true">
        {RAYS.map((ray, i) => (
          <span
            key={i}
            className="ray"
            style={{
              background: `linear-gradient(112deg, transparent ${ray.from}%, var(--ray) ${ray.peak}%, transparent ${ray.to}%)`,
              // 3本の間合いをずらす。そろうと、画面全体が明滅して見える
              animationDuration: `${ray.seconds}s`,
              animationDelay: `${ray.delay}s`,
            }}
          />
        ))}
      </div>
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
