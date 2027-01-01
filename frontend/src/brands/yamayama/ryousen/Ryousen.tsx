import { useMemo } from "react";
import { usePhone } from "../../usePhone";
import { heightsOf, tone } from "../lines";
import { useGlide } from "../useGlide";
import { ridges, VIEWS } from "./ridges";

// 漢字は高く、ひらがなは低く、句読点は谷になる。長く書くと、奥の山まで順に高くなる
export function Ryousen({ text }: { text: string }) {
  const view = usePhone() ? VIEWS.phone : VIEWS.pc;
  const heights = useMemo(() => heightsOf(text), [text]);
  // 最後の字まで持ち上がるように、8字ぶん先まで進める
  const written = useGlide(heights.length && heights.length + 8);

  return (
    <div className="sky lines" aria-hidden="true">
      <svg viewBox={`0 0 ${view.width} ${view.height}`}>
        {ridges(view, heights, written).map(({ front, d }) => (
          <path
            key={front}
            className="ridge"
            d={d}
            strokeWidth={0.8 + front ** 3 * 1.1}
            style={{ stroke: tone(front ** 1.6) }}
          />
        ))}
      </svg>
    </div>
  );
}
