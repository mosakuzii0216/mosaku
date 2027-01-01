import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useGlide } from "./useGlide";

const frames = (count: number) =>
  act(() => {
    for (let i = 0; i < count; i++) vi.advanceTimersToNextFrame();
  });

describe("useGlide", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const glide = (goal: number) =>
    renderHook(({ goal }) => useGlide(goal), { initialProps: { goal } });

  it("書いた分だけ、なめらかに追いかけて、ぴったり着く", () => {
    const { result, rerender } = glide(0);

    rerender({ goal: 10 });
    for (let i = 0; i < 5; i++) frames(1);
    expect(result.current).toBeGreaterThan(3);
    expect(result.current).toBeLessThan(8);

    for (let i = 0; i < 60; i++) frames(1);
    expect(result.current).toBe(10);
  });

  it("日記を開いたとき(一度に増えたとき)は、すぐに着く", () => {
    const { result, rerender } = glide(0);

    rerender({ goal: 400 });
    frames(1);

    expect(result.current).toBe(400);
  });
});
