import { useMemo } from "react";
import { usePhone } from "../../usePhone";
import { heightsOf, tone } from "../lines";
import { useGlide } from "../useGlide";
import { barkOf, ringsOf, VIEWS } from "./rings";

// 1字ずつ、外へ向かって巻いていく。長く書くと、同じ幹の中で輪が細かく詰まっていく
export function Nenrin({ text }: { text: string }) {
  const view = usePhone() ? VIEWS.phone : VIEWS.pc;
  const heights = useMemo(() => heightsOf(text), [text]);
  const bark = useMemo(() => barkOf(view), [view]);
  const wind = useMemo(() => ringsOf(view, heights), [view, heights]);
  const { rings, tip } = wind(useGlide(heights.length));
  const [x, y] = tip;

  return (
    <div className="sky lines" aria-hidden="true">
      <svg viewBox={`0 0 ${view.width} ${view.height}`}>
        <path className="bark" d={bark[0]} strokeWidth="1.2" />
        <path className="bark" d={bark[1]} strokeWidth="2.6" opacity="0.7" />
        {rings.map(({ d, near }, i) => (
          <path
            key={i}
            d={d}
            strokeWidth={1 + near ** 3 * 0.9}
            style={{ stroke: tone(0.18 + near ** 1.7 * 0.82) }}
          />
        ))}
        <circle className="line-halo" cx={x} cy={y} r={view.size * 0.07} />
        <circle className="line-tip" cx={x} cy={y} r={view.size * 0.03} />
      </svg>
    </div>
  );
}
