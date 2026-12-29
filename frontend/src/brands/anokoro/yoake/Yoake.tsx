import { useCallback } from "react";
import { FULL } from "../../words";
import { Pixels } from "../Pixels";
import type { Screen } from "../screen";
import { useSteps } from "../useSteps";
import { draw, LAST, PALETTE } from "./draw";

// 25字くらいで1コマ、太陽が昇る。400字で朝になる
export function Yoake({ text }: { text: string }) {
  const written = Math.min(1, text.length / FULL);
  const step = useSteps(Math.floor(written * LAST), 130);
  const paint = useCallback((screen: Screen) => draw(screen, step), [step]);
  return <Pixels palette={PALETTE} draw={paint} />;
}
