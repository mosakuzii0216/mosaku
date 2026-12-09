import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { NightSky } from "./NightSky";

// 流れている流れ星。流れていなければnull
const findShooting = () => document.querySelector(".shooting-star");

// 時計だけを進める
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

// くじ(Math.random)の目を決める。0なら最も早く、1に近いほど遅く流れる
const lottery = (value: number) =>
  vi.spyOn(Math, "random").mockReturnValue(value);

describe("NightSkyの流れ星", () => {
  // 本当に何分も待たずに、時計だけ進める
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("どんなに早くても、開いてから1分は流れない", () => {
    lottery(0);
    render(<NightSky />);

    pass(59_999);
    expect(findShooting()).toBeNull();

    pass(1);
    expect(findShooting()).not.toBeNull();
  });

  it("どんなに遅くても、3分たつまでに流れる", () => {
    lottery(0.9999);
    render(<NightSky />);

    pass(180_000);
    expect(findShooting()).not.toBeNull();
  });

  it("流れ終わると消えて、また次の1つを待つ", () => {
    render(<NightSky />);
    pass(180_000);

    fireEvent.animationEnd(findShooting()!);
    expect(findShooting()).toBeNull();

    pass(180_000);
    expect(findShooting()).not.toBeNull();
  });

  it("流れているあいだは、次の1つを待たない", () => {
    render(<NightSky />);
    pass(180_000);

    expect(findShooting()).not.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("動きを減らす設定では、流さない", () => {
    // 「視差効果を減らす」がオンの画面のふりをする
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: query === "(prefers-reduced-motion: reduce)",
        }) as MediaQueryList,
    );
    render(<NightSky />);

    pass(10 * 60_000);
    expect(findShooting()).toBeNull();
  });

  it("夜の書斎を出たら、待つのをやめる", () => {
    const { unmount } = render(<NightSky />);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
