// マリンスノーの数。動くものは、灯り2つと合わせて36個(guide.mdの50個までに収める)
const SNOW_COUNT = 34;

// 0〜1の間に、かたまらずにばらける数列。乱数ではないので、いつ開いても同じ並びになる
const spread = (i: number, step: number) => (i * step) % 1;

// マリンスノー。単位は、xが画面の幅の1%(vw)、流れる幅が画面の短い辺の1%(vmin)。
// 上から下へ、ゆっくり沈む。secondsが沈む秒数で、delayは沈む途中から始める
const SNOW = Array.from({ length: SNOW_COUNT }, (_, k) => {
  const i = k + 1;
  const seconds = 22 + spread(i, 0.569840291) * 16;
  return {
    x: 2 + spread(i, 0.6180339887) * 96,
    drift: (spread(i, 0.7548776662) - 0.5) * 10,
    size: 1.6 + spread(i, 0.7320508076) * 1.8,
    seconds,
    delay: -spread(i, 0.2360679775) * seconds,
  };
});

// 海の底の灯り。自分の灯りを、円いグラデーションの光で表して(形は描かない)、
// 光の外は真っ暗。そこへ、マリンスノーが沈んでいく。飾りなので、読み上げには出さない
export function Lamp() {
  return (
    <div className="abyss" aria-hidden="true">
      {/* 光は2枚重ねる。広くやわらかい水の明るみと、手もとの灯り */}
      <div className="abyss-halo" />
      <div className="abyss-flame" />
      {SNOW.map((snow, i) => (
        <span
          key={i}
          className="abyss-snow"
          style={{
            width: snow.size,
            height: snow.size,
            // 出る場所・流れる幅。CSSが読む
            ["--x" as string]: `${snow.x.toFixed(2)}vw`,
            ["--drift" as string]: `${snow.drift.toFixed(2)}vmin`,
            animationDuration: `${snow.seconds.toFixed(1)}s`,
            animationDelay: `${snow.delay.toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
