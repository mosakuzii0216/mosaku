// 泡の数。動くものは、波2つと光る粒16と合わせて42個(guide.mdの50個までに収める)
const BUBBLE_COUNT = 24;

// 0〜1の間に、かたまらずにばらける数列。乱数ではないので、いつ開いても同じ並びになる
const spread = (i: number, step: number) => (i * step) % 1;

// 寄せる夜光の波。xは光の真ん中で、波の幅の%。secondsは寄せて引くまでの秒数。
// 2つの秒数をずらして、一緒に寄せる時とばらばらに寄せる時がある
const WAVES = [
  { x: 36, seconds: 9, delay: 0 },
  { x: 70, seconds: 13, delay: -5 },
];

// 波が寄せたときに光る粒。波1つに8つずつ、その波の光の辺りに散らす。
// xとyは画面の幅と高さの%。波と同じ秒数で回って、波がいちばん寄った少しあとに光る
const SPARKS = WAVES.flatMap((wave, n) =>
  Array.from({ length: 8 }, (_, k) => {
    const i = k + 1 + n * 8;
    // 波は画面より左右に10%ずつ広いので、画面の上での光の真ん中に直す
    const center = -10 + wave.x * 1.2;
    const x = center - 26 + spread(i, 0.6180339887) * 52;
    return {
      x: Math.min(98, Math.max(2, x)),
      y: 88 + spread(i, 0.4142135624) * 9,
      seconds: wave.seconds,
      // 1周ぶん前へずらして、ずれを0以下にする(開いたときから回っている)
      delay: wave.delay - wave.seconds + spread(i, 0.7548776662) * 1.2,
    };
  }),
);

// 泡。xは画面の幅の%、流れる幅は画面の幅の1%(vw)、大きさと横ゆれはpx。
// secondsが底から上の端までのぼる秒数で、delayはのぼる途中から始める
const BUBBLES = Array.from({ length: BUBBLE_COUNT }, (_, k) => {
  const i = k + 1;
  const seconds = 16 + spread(i, 0.569840291) * 12;
  return {
    x: 3 + spread(i, 0.6180339887) * 94,
    drift: (spread(i, 0.7548776662) - 0.5) * 6,
    size: 2.5 + spread(i, 0.7320508076) * 3,
    wobble: 2 + spread(i, 0.3247179572) * 3,
    wobbleSeconds: 2.2 + spread(i, 0.1010101) * 2,
    seconds,
    // 0.2360679775だと、横の0.6180339887とかみ合って、開いた瞬間に斜めの線に並ぶ
    delay: -spread(i, 0.4142135624) * seconds,
  };
});

// 海の底の夜光と泡。光の形は描かない(波の光は、soko.cssが円いグラデーションで敷く)。
// 飾りなので、読み上げには出さない
export function Seabed() {
  return (
    <div className="soko-sea" aria-hidden="true">
      {WAVES.map((wave, i) => (
        <div
          key={`wave-${i}`}
          className="soko-wave"
          style={{
            ["--x" as string]: `${wave.x}%`,
            animationDuration: `${wave.seconds}s`,
            animationDelay: `${wave.delay}s`,
          }}
        />
      ))}
      {SPARKS.map((spark, i) => (
        <span
          key={`spark-${i}`}
          className="soko-spark"
          style={{
            ["--x" as string]: `${spark.x.toFixed(1)}%`,
            ["--y" as string]: `${spark.y.toFixed(1)}%`,
            animationDuration: `${spark.seconds}s`,
            animationDelay: `${spark.delay.toFixed(2)}s`,
          }}
        />
      ))}
      {BUBBLES.map((bubble, i) => (
        <span
          key={`bubble-${i}`}
          className="soko-bubble"
          style={{
            width: bubble.size,
            height: bubble.size,
            // 出る場所・流れる幅・横ゆれ。CSSが読む
            ["--x" as string]: `${bubble.x.toFixed(2)}%`,
            ["--drift" as string]: `${bubble.drift.toFixed(2)}vw`,
            ["--wobble" as string]: `${bubble.wobble.toFixed(1)}px`,
            ["--wobble-seconds" as string]: `${bubble.wobbleSeconds.toFixed(1)}s`,
            animationDuration: `${bubble.seconds.toFixed(1)}s`,
            animationDelay: `${bubble.delay.toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
