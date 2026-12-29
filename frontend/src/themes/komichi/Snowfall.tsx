// 雪の粒の数。guide.mdの、動くもの50個までに収める
const FLAKE_COUNT = 40;

// 0〜1の間に、かたまらずにばらける数列。乱数ではないので、いつ開いても同じ並びになる
const spread = (i: number, step: number) => (i * step) % 1;

// 雪の粒。xとyは画面の幅と高さの%、流れる幅は画面の幅の1%(vw)、大きさと横ゆれはpx。
// secondsが画面の上から下まで降る秒数で、delayは降る途中から始める。
// yは、動きを減らす設定の人に見せる、止まった絵での高さ
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, k) => {
  const i = k + 1;
  const seconds = 13 + spread(i, 0.569840291) * 9;
  return {
    x: spread(i, 0.6180339887) * 100,
    y: spread(i, 0.4142135624) * 100,
    drift: (spread(i, 0.7548776662) - 0.5) * 8,
    size: 2 + spread(i, 0.7320508076) * 2.6,
    opacity: 0.55 + spread(i, 0.9134) * 0.45,
    sway: 3 + spread(i, 0.3247179572) * 5,
    swaySeconds: 2.8 + spread(i, 0.1010101) * 3,
    seconds,
    // 0.2360679775だと、横の0.6180339887とかみ合って、開いた瞬間に斜めの線に並ぶ
    delay: -spread(i, 0.4142135624) * seconds,
  };
});

// 雪の小径の雪。街灯の形は描かない(光はkomichi.cssが円いグラデーションで敷く)。
// 画面いっぱいに降らせて、光の中でだけ明るく見せる。飾りなので、読み上げには出さない
export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((flake, i) => (
        <span
          key={i}
          className="flake"
          style={{
            width: flake.size,
            height: flake.size,
            opacity: Number(flake.opacity.toFixed(2)),
            // 置く場所・流れる幅・横ゆれ。CSSが読む
            ["--x" as string]: `${flake.x.toFixed(2)}%`,
            ["--y" as string]: `${flake.y.toFixed(1)}%`,
            ["--drift" as string]: `${flake.drift.toFixed(2)}vw`,
            ["--sway" as string]: `${flake.sway.toFixed(1)}px`,
            ["--sway-seconds" as string]: `${flake.swaySeconds.toFixed(1)}s`,
            animationDuration: `${flake.seconds.toFixed(1)}s`,
            animationDelay: `${flake.delay.toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
