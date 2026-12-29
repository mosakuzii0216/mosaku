import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useSteps } from "./useSteps";

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("useSteps", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("書いた分だけ、100msごとに1つずつ追いかける", () => {
    const { result, rerender } = renderHook(({ goal }) => useSteps(goal, 100), {
      initialProps: { goal: 0 },
    });

    rerender({ goal: 2 });
    expect(result.current).toBe(0);
    wait(100);
    expect(result.current).toBe(1);
    wait(100);
    expect(result.current).toBe(2);
    wait(1000);
    expect(result.current).toBe(2);
  });

  it("字を消したら、戻っていく", () => {
    const { result, rerender } = renderHook(({ goal }) => useSteps(goal, 100), {
      initialProps: { goal: 5 },
    });

    rerender({ goal: 4 });
    wait(100);

    expect(result.current).toBe(4);
  });

  it("日記を開いたとき(一度に増えたとき)は、すぐに着く", () => {
    const { result, rerender } = renderHook(({ goal }) => useSteps(goal, 100), {
      initialProps: { goal: 0 },
    });

    rerender({ goal: 400 });
    wait(100);

    expect(result.current).toBe(400);
  });
});
