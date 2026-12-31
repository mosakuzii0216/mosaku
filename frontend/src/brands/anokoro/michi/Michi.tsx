import { useCallback, useEffect, useMemo, useState } from "react";
import { endsOf, isStill } from "../../words";
import { Pixels } from "../Pixels";
import type { Screen } from "../screen";
import { useSteps } from "../useSteps";
import { draw, PALETTE } from "./draw";

// 手を止めたか。1.7秒書かなかったら、休む
function useRest(text: string) {
  const [restedAt, setRestedAt] = useState(text);
  useEffect(() => {
    const id = setTimeout(() => setRestedAt(text), 1700);
    return () => clearTimeout(id);
  }, [text]);
  return restedAt === text;
}

// 休んでいるあいだの、焚き火のコマ
function useFlame(isResting: boolean) {
  const [flame, setFlame] = useState(0);
  useEffect(() => {
    if (!isResting || isStill()) return;
    const id = setInterval(() => setFlame((flame) => 1 - flame), 420);
    return () => clearInterval(id);
  }, [isResting]);
  return flame;
}

// 1字で1歩。1文で、道しるべが1本。手を止めると、旅人が焚き火で休む
export function Michi({ text }: { text: string }) {
  const goal = text.length * 2;
  const far = useSteps(goal, 80);
  const signs = useMemo(() => endsOf(text), [text]);
  const isResting = useRest(text) && far === goal;
  const flame = useFlame(isResting);
  const paint = useCallback(
    (screen: Screen) => draw(screen, { far, signs, isResting, flame }),
    [far, signs, isResting, flame],
  );
  return <Pixels palette={PALETTE} draw={paint} />;
}
