import { useEffect, useState } from "react";
import { isStill } from "../words";

// goalを、なめらかに追いかける数。書いた分だけ、線がすっと伸びる。
// 日記を開いたとき(一度に増えたとき)と、動きを減らす設定の人には、着いた絵をすぐに見せる
export function useGlide(goal: number) {
  const [now, setNow] = useState(goal);

  useEffect(() => {
    if (now === goal) return;
    const rest = goal - now;
    const isJump = Math.abs(rest) > 60 || Math.abs(rest) < 0.05 || isStill();
    const id = requestAnimationFrame(() =>
      setNow(isJump ? goal : now + rest * 0.12),
    );
    return () => cancelAnimationFrame(id);
  }, [goal, now]);

  return now;
}
