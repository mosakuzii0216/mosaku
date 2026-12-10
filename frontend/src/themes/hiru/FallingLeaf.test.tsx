import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { FallingLeaf } from "./FallingLeaf";

// 落ちている葉。落ちていなければnull
const findFall = () => document.querySelector<HTMLElement>(".fall");

// 落ちている葉の色
const leafColor = () => findFall()!.querySelector("path")!.getAttribute("fill");

// 時計だけを進める
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

// くじ(Math.random)の目を決める。0なら最も早く、1に近いほど遅く落ちる
const lottery = (value: number) =>
  vi.spyOn(Math, "random").mockReturnValue(value);

describe("FallingLeaf", () => {
  // 本当に何分も待たずに、時計だけ進める
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("飾りなので、読み上げには出さない", () => {
    render(<FallingLeaf />);

    expect(document.querySelector(".sky")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("どんなに早くても、開いてから1分は落ちない", () => {
    lottery(0);
    render(<FallingLeaf />);

    pass(59_999);
    expect(findFall()).toBeNull();

    pass(1);
    expect(findFall()).not.toBeNull();
  });

  it("どんなに遅くても、3分たつまでに1枚落ちる", () => {
    lottery(0.9999);
    render(<FallingLeaf />);

    pass(180_000);
    expect(findFall()).not.toBeNull();
  });

  it("落ちきると消えて、また次の1枚を待つ", () => {
    render(<FallingLeaf />);
    pass(180_000);

    fireEvent.animationEnd(findFall()!);
    expect(findFall()).toBeNull();

    pass(180_000);
    expect(findFall()).not.toBeNull();
  });

  it("落ちているあいだは、次の1枚を待たない", () => {
    render(<FallingLeaf />);
    pass(180_000);

    expect(findFall()).not.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("銀杏が多めで、ときどき紅葉が落ちる", () => {
    // くじの目が6割より小さいと銀杏、大きいと紅葉
    lottery(0.59);
    const first = render(<FallingLeaf />);
    pass(180_000);
    expect(leafColor()).toBe("#d9a93a");
    first.unmount();

    lottery(0.6);
    render(<FallingLeaf />);
    pass(180_000);
    expect(leafColor()).toBe("#c4603a");
  });

  it("9〜12秒かけて、ゆっくり落ちる", () => {
    lottery(0);
    const first = render(<FallingLeaf />);
    pass(180_000);
    expect(findFall()!.style.animationDuration).toBe("9s");
    first.unmount();

    lottery(0.9999);
    render(<FallingLeaf />);
    pass(180_000);
    expect(parseFloat(findFall()!.style.animationDuration)).toBeCloseTo(12, 2);
  });

  it("動きを減らす設定では、落とさない", () => {
    // 「視差効果を減らす」がオンの画面のふりをする
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: query === "(prefers-reduced-motion: reduce)",
        }) as MediaQueryList,
    );
    render(<FallingLeaf />);

    pass(10 * 60_000);
    expect(findFall()).toBeNull();
  });

  it("昼の縁側を出たら、待つのをやめる", () => {
    const { unmount } = render(<FallingLeaf />);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
