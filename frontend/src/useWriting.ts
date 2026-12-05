import { useEffect, useState } from "react";

// 書いている間か、本文を打ち始めたら書いている。マウスを動かすか、画面に触れたら戻す。
export function useWriting() {
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    // 書いていない間は、何も見張らない
    if (!isWriting) return;
    const stop = () => setIsWriting(false);
    // マウスの位置。見張っている間だけ覚えておけばいいので、ただの変数でいい。
    let last: { x: number; y: number } | undefined;
    // safariは、文字が増えて画面が送られただけでも「マウスが動いた」と知らせてくる。
    // そのときマウスの位置は変わらないので、位置が変わったときだけ戻す
    const onMove = (e: PointerEvent) => {
      if (last && (e.clientX !== last.x || e.clientY !== last.y)) stop();
      last = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", stop);
    // 戻ったら、見張りをやめる
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", stop);
    };
  }, [isWriting]);

  return {
    isWriting,
    start: () => setIsWriting(true),
    stop: () => setIsWriting(false),
  };
}
