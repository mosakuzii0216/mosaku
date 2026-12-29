import { Slices } from "../shapes";

// ソーダに浮かぶアイス
export const Cream = ({ r }: { r: number }) => (
  <path
    d={`M${-r * 1.7} ${r * 0.7}a${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.5} ${-r * 1.35}a${r * 1.05} ${r * 1.05} 0 0 1 ${r * 2} ${-r * 0.3}a${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.95} ${r * 1.65}v${r * 1.2}h${-r * 3.45}Z`}
  />
);

export const Cherry = ({ r }: { r: number }) => (
  <>
    <path
      d={`M${r * 0.1} ${-r * 0.8}C${r * 0.3} ${-r * 2.3} ${r * 1.1} ${-r * 2.9} ${r * 2} ${-r * 3.2}`}
      fill="none"
      stroke="var(--paper-7)"
      strokeWidth={r * 0.24}
      strokeLinecap="round"
    />
    <circle r={r} />
    <ellipse
      rx={r * 0.2}
      ry={r * 0.3}
      fill="var(--paper-6)"
      transform={`translate(${-r * 0.36} ${-r * 0.36}) rotate(40)`}
    />
  </>
);

// ストロー。斜めのしま
export const Straw = ({ size, width }: { size: number; width: number }) => (
  <>
    <path d={`M${-width / 2} 0V${-size}H${width / 2}V0Z`} />
    {Array.from({ length: Math.floor(size / (width * 1.9)) }, (_, i) => (
      <path
        key={i}
        fill="var(--paper-6)"
        d={`M${-width / 2} ${-size + i * width * 1.9 + width * 1.3}l${width} ${-width * 0.8}v${width * 0.9}l${-width} ${width * 0.8}Z`}
      />
    ))}
  </>
);

export const Lemon = ({ r }: { r: number }) => (
  <>
    <circle r={r} />
    <circle r={r * 0.86} fill="var(--paper-6)" />
    <Slices r={r * 0.93} count={8} />
  </>
);
