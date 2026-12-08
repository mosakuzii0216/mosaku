// 岬の灯台。右の岬に立つ灯台と、灯から伸びる光の筋。飾りなので、読み上げには出さない
// 目盛り1つが1px。箱の下の端を、水平線に合わせる
export function Lighthouse() {
  return (
    <svg className="cape" viewBox="0 0 400 160" aria-hidden="true">
      <defs>
        {/* 光の筋は、灯から離れるほど薄くなる */}
        <linearGradient id="beam-fade" x1="1" x2="0">
          <stop offset="0" stopColor="#ffecb4" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#ffecb4" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ffecb4" stopOpacity="0" />
        </linearGradient>
        {/* 灯は、真ん中が白く、外ほど金色に溶ける */}
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.18" stopColor="#ffe3a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe3a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* 光の筋。灯から左へ、遠くほど広がる */}
      <path
        className="beam"
        d="M280 18 L-1000 -58 L-1000 102 L280 26 Z"
        fill="url(#beam-fade)"
      />
      {/* 岬と灯台の影 */}
      <path
        d="M0 160 C100 146 160 112 220 94 C280 76 340 68 400 64 H1400 V160 Z"
        fill="#060b11"
      />
      <path d="M273 84 L276 28 H284 L287 84 Z" fill="#141e2a" />
      <rect x="275" y="18" width="10" height="10" fill="#1e2a38" />
      <path d="M271 19 L280 8 L289 19 Z" fill="#0d151e" />
      {/* 灯と、海に映る灯 */}
      <g className="lamp" fill="#ffe3a0">
        <circle cx="280" cy="22" r="36" fill="url(#lamp-glow)" />
        <rect x="268" y="172" width="24" height="2" opacity="0.35" />
        <rect x="262" y="184" width="36" height="2" opacity="0.22" />
        <rect x="272" y="198" width="16" height="2" opacity="0.15" />
      </g>
    </svg>
  );
}
