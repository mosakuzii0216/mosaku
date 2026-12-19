// 火の粉。xは焚き火の真ん中からの横のずれ(px)、driftは昇りながら流れる横の幅(px)。
// 数は少なく、ゆっくり昇る。secondsとdelayが間合い(秒)。そろうと、一斉に昇って見える
const EMBERS = [
  { x: -22, size: 2, drift: -18, seconds: 11, delay: -2 },
  { x: -14, size: 3, drift: 14, seconds: 13, delay: -9 },
  { x: -6, size: 2, drift: -8, seconds: 10, delay: -5 },
  { x: -1, size: 3, drift: 22, seconds: 14, delay: -12 },
  { x: 4, size: 2, drift: -24, seconds: 12, delay: -7 },
  { x: 9, size: 2, drift: 10, seconds: 9, delay: -1 },
  { x: 15, size: 3, drift: -12, seconds: 13, delay: -4 },
  { x: 21, size: 2, drift: 26, seconds: 11, delay: -10 },
  { x: -18, size: 2, drift: 6, seconds: 12, delay: -6 },
  { x: -9, size: 3, drift: -20, seconds: 14, delay: -3 },
  { x: 2, size: 2, drift: 16, seconds: 10, delay: -11 },
  { x: 12, size: 2, drift: -6, seconds: 9, delay: -8 },
  { x: 18, size: 3, drift: 20, seconds: 13, delay: -13 },
  { x: -3, size: 2, drift: -14, seconds: 12, delay: -0.5 },
];

// 旅の野営の焚き火。右の下に、薪と炎と、昇っていく火の粉。飾りなので、読み上げには出さない
// 目盛り1つが1px。箱の下の端が、画面の下の端
export function Campfire() {
  return (
    <div className="camp" aria-hidden="true">
      {/* 地面を照らす火の明かり。ゆっくり息をするように強弱する */}
      <div className="glow" />
      <svg className="fire" viewBox="0 0 120 80">
        <defs>
          {/* 炎は、根元が白っぽく、先ほど杏色に溶ける */}
          <linearGradient id="flame-fill" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0" stopColor="#ffe9b8" />
            <stop offset="0.45" stopColor="#f5a65b" stopOpacity="0.85" />
            <stop offset="1" stopColor="#e0703a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* 炎。根元を軸に、縦に伸び縮みする */}
        <path
          className="flame"
          d="M60 66 C44 58 46 40 56 28 C57 36 62 38 62 30 C70 40 78 56 60 66 Z"
          fill="url(#flame-fill)"
        />
        {/* 薪。交差して組んだ2本 */}
        <rect
          x="34"
          y="64"
          width="52"
          height="7"
          rx="3.5"
          transform="rotate(-9 60 67)"
          fill="#1d130d"
        />
        <rect
          x="34"
          y="64"
          width="52"
          height="7"
          rx="3.5"
          transform="rotate(9 60 67)"
          fill="#2a1b12"
        />
      </svg>
      {EMBERS.map((ember, i) => (
        <span
          key={i}
          className="ember"
          style={{
            left: `calc(50% + ${ember.x}px)`,
            width: ember.size,
            height: ember.size,
            // 昇りながら流れる横の幅。キーフレームが読む
            ["--drift" as string]: `${ember.drift}px`,
            animationDuration: `${ember.seconds}s`,
            animationDelay: `${ember.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
