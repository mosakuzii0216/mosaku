// はさみで切った形。丸いものは真ん中を、立っているものは根もとを、(0, 0)に置く。
// 色は、貼る側(Papers)が決める

const list = (count: number) => Array.from({ length: count }, (_, i) => i);

export const Ball = ({ r }: { r: number }) => <circle r={r} />;

// 半分の丸
export const Dome = ({ r }: { r: number }) => (
  <path d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z`} />
);

// 葉。右へ向かって1枚。葉脈は、地の色で抜く
export const Leaf = ({ size }: { size: number }) => (
  <>
    <path
      d={`M0 0C${size * 0.25} ${-size * 0.38} ${size * 0.72} ${-size * 0.36} ${size} 0C${size * 0.72} ${size * 0.36} ${size * 0.25} ${size * 0.38} 0 0Z`}
    />
    <path
      d={`M${size * 0.12} 0H${size * 0.8}`}
      stroke="var(--bg)"
      strokeWidth={size * 0.035}
      strokeLinecap="round"
    />
  </>
);

// 枝。左右に葉を付けながら、上へ伸びる
export function Sprig(props: { size: number; leaves: number; width: number }) {
  const { size, leaves, width } = props;
  return (
    <>
      <path
        d={`M${-width * 0.4} 1H${width * 0.4}L${width * 0.22} ${-size}H${-width * 0.22}Z`}
      />
      {list(leaves).flatMap((i) => {
        const at = (i + 0.7) / leaves;
        const small = 1 - at * 0.42;
        return [-1, 1].map((side) => (
          <ellipse
            key={`${i}${side}`}
            cx={side * width * 1.5 * small}
            rx={width * 1.55 * small}
            ry={width * 0.6 * small}
            transform={`translate(0 ${-size * at}) rotate(${side * -36})`}
          />
        ));
      })}
      <ellipse cy={-size - width * 0.9} rx={width * 0.6} ry={width * 1.5} />
    </>
  );
}

// 花。真ん中の丸まで、同じ紙
export function Flower(props: { r: number; petals: number; fat?: number }) {
  const { r, petals, fat = 0.3 } = props;
  return (
    <>
      {list(petals).map((i) => (
        <ellipse
          key={i}
          cy={-r * 0.62}
          rx={r * fat}
          ry={r * 0.5}
          transform={`rotate(${(i * 360) / petals})`}
        />
      ))}
      <circle r={r * 0.34} />
    </>
  );
}

// 下の端の波。丸い山を、widthごとに並べる
export const Waves = ({ width, height }: { width: number; height: number }) => (
  <path
    d={`M-20 0${`q${width / 2} ${-height} ${width} 0`.repeat(Math.ceil(210 / width))}V90H-20Z`}
  />
);

// 下の端の、ゆるいうねり。山と谷が、交互に来る
export function Swell({ width, height }: { width: number; height: number }) {
  const [quarter, half] = [width / 4, width / 2];
  const one = `q${quarter} ${-height} ${half} 0t${half} 0`;
  return <path d={`M-20 0${one.repeat(Math.ceil(220 / width))}V90H-20Z`} />;
}

// みかんやレモンの房。真ん中から上へ、1つ
export function Slice({ r }: { r: number }) {
  const [x, y, arc] = [r * 0.216, r * 0.729, r * 0.76];
  return (
    <path
      d={`M0 ${-r * 0.17}L${-x} ${-y}A${arc} ${arc} 0 0 1 ${x} ${-y}Z`}
      stroke="currentColor"
      strokeWidth={r * 0.08}
      strokeLinejoin="round"
    />
  );
}

// 房を、輪に並べる
export const Slices = ({ r, count }: { r: number; count: number }) =>
  list(count).map((i) => (
    <g key={i} transform={`rotate(${(i * 360) / count})`}>
      <Slice r={r} />
    </g>
  ));
