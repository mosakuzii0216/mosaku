import { useMemo } from "react";
import { clamp } from "../../math";
import { usePhone } from "../../usePhone";
import { endsOf, FULL } from "../../words";
import { heightsOf, pathOf, reliefAt } from "../lines";
import { useGlide } from "../useGlide";
import { contoursOf, routeOf, VIEWS } from "./map";

// 400字で、道が山頂に着く。書いていない先は描かない。1文ごとに、小さな印が残る
export function Toukousen({ text }: { text: string }) {
  const view = usePhone() ? VIEWS.phone : VIEWS.pc;
  const contours = useMemo(() => contoursOf(view), [view]);
  const route = useMemo(() => routeOf(view.points), [view]);
  const heights = useMemo(() => heightsOf(text), [text]);
  const written = useGlide(heights.length);

  // n字目の場所。漢字の続く所と、ひらがなの続く所で、道が左右に少し寄る
  const all = Math.max(FULL, heights.length);
  const at = (n: number): [number, number] => {
    const { x, y, side } = route(n / all);
    const shift = (reliefAt(heights, n) - 0.38) * 2.6 * clamp(n / 4);
    return [x + side[0] * shift, y + side[1] * shift];
  };
  const steps = clamp(Math.ceil(written * 2), 1, 500);
  const road = pathOf(
    Array.from({ length: steps + 1 }, (_, i) => at((written * i) / steps)),
  );
  const signs = [0, ...endsOf(text).filter((end) => end + 2 <= written)];
  const [x, y] = at(written);

  return (
    <div className="sky lines" aria-hidden="true">
      <svg viewBox={`0 ${view.top} ${view.width} ${view.height}`}>
        <g className="contour-map">
          {contours.map((d, i) => (
            <path key={i} className="contour" d={d} />
          ))}
        </g>
        <path className="road road-glow" d={road} />
        <path className="road" d={road} />
        {signs.map((n) => {
          const [x, y] = at(n);
          return <circle key={n} className="road-sign" cx={x} cy={y} r="1.2" />;
        })}
        <circle className="line-halo" cx={x} cy={y} r="3.2" />
        <circle className="line-tip" cx={x} cy={y} r="1.4" />
      </svg>
    </div>
  );
}
