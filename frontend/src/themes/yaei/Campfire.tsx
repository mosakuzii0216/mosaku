// 火の粉の数。動くものは、明かり3つと合わせて41個(guide.mdの50個までに収める)
const EMBER_COUNT = 38;

// 0〜1の間に、かたまらずにばらける数列。乱数ではないので、いつ開いても同じ並びになる
const spread = (i: number, step: number) => (i * step) % 1;

// 火の粉。単位は、xと流れる幅が画面の短い辺の1%(vmin)、昇る高さが画面の高さの1%(vh)。
// 真ん中の近くから出て、少し右へ流れながら昇る。secondsが昇る秒数で、delayは昇る途中から始める
const EMBERS = Array.from({ length: EMBER_COUNT }, (_, k) => {
  const i = k + 1;
  const seconds = 8 + spread(i, 0.569840291) * 6;
  return {
    x: (spread(i, 0.6180339887) - 0.5) * 22,
    drift: (spread(i, 0.7548776662) - 0.35) * 52,
    rise: 56 + spread(i, 0.4142135624) * 30,
    size: 2.2 + spread(i, 0.7320508076) * 2,
    sway: 3 + spread(i, 0.3247179572) * 5,
    swaySeconds: 2.2 + spread(i, 0.1010101) * 2.6,
    seconds,
    delay: -spread(i, 0.2360679775) * seconds,
  };
});

// 旅の野営の焚き火。火の形は描かない。画面の下の真ん中から、円いグラデーションの光で火を表して、
// そこから火の粉が昇っていく。飾りなので、読み上げには出さない
export function Campfire() {
  return (
    <div className="camp" aria-hidden="true">
      {/* 光は3枚重ねる。広くやわらかい明かりと、中くらいの赤み、根元の熱い芯 */}
      <div className="bed" />
      <div className="core" />
      <div className="hot" />
      {EMBERS.map((ember, i) => (
        <span
          key={i}
          className="ember"
          style={{
            width: ember.size,
            height: ember.size,
            // 出る場所・流れる幅・昇る高さ・横ゆれ。CSSが読む
            ["--x" as string]: `${ember.x.toFixed(2)}vmin`,
            ["--drift" as string]: `${ember.drift.toFixed(2)}vmin`,
            ["--rise" as string]: `${ember.rise.toFixed(1)}vh`,
            ["--sway" as string]: `${ember.sway.toFixed(1)}px`,
            ["--sway-seconds" as string]: `${ember.swaySeconds.toFixed(1)}s`,
            animationDuration: `${ember.seconds.toFixed(1)}s`,
            animationDelay: `${ember.delay.toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
