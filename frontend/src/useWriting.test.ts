import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useWriting } from "./useWriting";

// マウスがx・yの位置にあると、知らせる
const pointerAt = (x: number, y: number) =>
  act(() => {
    window.dispatchEvent(
      new PointerEvent("pointermove", { clientX: x, clientY: y }),
    );
  });

// 書き始めたところから始める
const startWriting = () => {
  const { result } = renderHook(() => useWriting());
  act(() => result.current.start());
  return result;
};

describe("書いているあいだか", () => {
  it("開いたときは、書いていない", () => {
    const { result } = renderHook(() => useWriting());

    expect(result.current.isWriting).toBe(false);
  });

  it("本文を打ち始めたら、書いている", () => {
    const result = startWriting();

    expect(result.current.isWriting).toBe(true);
  });

  it("マウスを横に動かしたら、戻る", () => {
    const result = startWriting();

    pointerAt(100, 200);
    pointerAt(104, 200);

    expect(result.current.isWriting).toBe(false);
  });

  it("マウスを縦に動かしても、戻る", () => {
    const result = startWriting();

    pointerAt(100, 200);
    pointerAt(100, 203);

    expect(result.current.isWriting).toBe(false);
  });

  it("マウスが止まったまま、画面が送られただけなら、書いているまま", () => {
    const result = startWriting();

    // Safariは、画面が送られるたびに、同じ位置で知らせてくる
    pointerAt(100, 200);
    pointerAt(100, 200);
    pointerAt(100, 200);

    expect(result.current.isWriting).toBe(true);
  });

  it("画面に触れたら、戻る", () => {
    const result = startWriting();

    act(() => {
      window.dispatchEvent(new PointerEvent("pointerdown"));
    });

    expect(result.current.isWriting).toBe(false);
  });

  it("本文から離れたら、戻る", () => {
    const result = startWriting();

    act(() => result.current.stop());

    expect(result.current.isWriting).toBe(false);
  });
});
