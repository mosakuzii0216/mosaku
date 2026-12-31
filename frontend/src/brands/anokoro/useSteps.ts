import { useEffect, useRef, useState } from "react";
import { isStill } from "../words";

// goalを、コマ送りで追いかける数。昔のゲームのように、msごとにカクッと進む。
// 日記を開いたとき(一度に増えたとき)と、動きを減らす設定の人には、着いた絵をすぐに見せる
export function useSteps(goal: number, ms: number) {
  const [now, setNow] = useState(goal);
  const target = useRef(goal);
  const isThere = now === goal;

  useEffect(() => {
    target.current = goal;
  }, [goal]);

  useEffect(() => {
    if (isThere) return;
    const id = setInterval(() => {
      setNow((now) => {
        const rest = target.current - now;
        if (Math.abs(rest) > 120 || isStill()) return target.current;
        return now + Math.sign(rest) * Math.ceil(Math.abs(rest) / 5);
      });
    }, ms);
    return () => clearInterval(id);
  }, [isThere, ms]);

  return now;
}
