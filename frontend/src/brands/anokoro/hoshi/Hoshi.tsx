import { useCallback, useMemo } from "react";
import { endsOf } from "../../words";
import { Pixels } from "../Pixels";
import type { Screen } from "../screen";
import { useSteps } from "../useSteps";
import { draw, PALETTE } from "./draw";

// 1字ごとに、星が少し回る。1文で、小さな月が1つ増える
export function Hoshi({ text }: { text: string }) {
  const step = useSteps(text.length, 90);
  const ends = useMemo(() => endsOf(text), [text]);
  const paint = useCallback(
    (screen: Screen) => draw(screen, { step, ends }),
    [step, ends],
  );
  return <Pixels palette={PALETTE} draw={paint} />;
}
