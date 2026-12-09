import { makeStars } from "../../sky/stars";

// 光の筋は、アイコンと同じく左上から右下へ差す「\」の向き。68度の帯で切り抜く
const ANGLE = 68;

// アイコンのプリズムの3色。白く差し込んだ光が、下でこの3色に分かれる
const MINT = "110, 236, 190";
const CREAM = "255, 236, 165";
const PEACH = "255, 150, 112";

// 光の筋3本。fromからtoが筋の幅(%)、peakが一番明るい所。colorは下の方の色。
// secondsとdelayが間合い(秒)
const RAYS = [
  { from: 20, peak: 24, to: 29, color: MINT, seconds: 11, delay: -3 },
  { from: 33, peak: 35, to: 38, color: CREAM, seconds: 15, delay: -8 },
  { from: 43, peak: 48, to: 54, color: PEACH, seconds: 19, delay: -1 },
];

// 光の粒も、筋と同じ3色を順にまとう。fillが粒の色、glowがまわりのにじみ
const MOTE_COLORS = [
  { fill: "#d4fae9", glow: "rgba(143, 240, 204, 0.55)" },
  { fill: "#fff4d2", glow: "rgba(255, 230, 160, 0.5)" },
  { fill: "#ffd9c6", glow: "rgba(255, 172, 134, 0.55)" },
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
              // 筋の色。帯に沿って(帯と直角の向きに)、上は白く、下は筋ごとの色
              background: `linear-gradient(${ANGLE + 90}deg, rgba(255, 255, 255, 0.33), rgba(${ray.color}, 0.29) 22%, rgba(${ray.color}, 0.26))`,
              // 筋の形。帯のところだけ見せる
              maskImage: `linear-gradient(${ANGLE}deg, transparent ${ray.from}%, #000 ${ray.peak}%, transparent ${ray.to}%)`,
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
              // 筋の3色を、粒ごとに順にまとう
              background: MOTE_COLORS[i % 3].fill,
              boxShadow: `0 0 6px 1px ${MOTE_COLORS[i % 3].glow}`,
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
