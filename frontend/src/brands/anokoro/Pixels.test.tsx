import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { Pixels } from "./Pixels";
import type { Screen } from "./screen";

const PALETTE = ["#102030", "#405060", "#708090", "#a0b0c0"];

// 絵の場所の大きさを決めて、canvasに塗った点を受け取る
function paintAt(width: number, height: number, draw: (s: Screen) => void) {
  const putImageData = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createImageData: (w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    }),
    putImageData,
  } as never);
  vi.stubGlobal("ResizeObserver", function (onResize: ResizeObserverCallback) {
    const entry = { contentRect: { width, height } } as ResizeObserverEntry;
    return {
      observe: () => onResize([entry], {} as ResizeObserver),
      disconnect: () => {},
    };
  });
  const { container } = render(<Pixels palette={PALETTE} draw={draw} />);
  const image = putImageData.mock.lastCall?.[0] as { data: Uint8ClampedArray };
  return { container, data: [...image.data] };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Pixels", () => {
  it("置いた色の番号を、4色のうちの1色で塗る", () => {
    const { data } = paintAt(1280, 720, ({ set }) => {
      set(0, 0, 3);
      set(1, 0, 1);
    });

    expect(data.slice(0, 12)).toEqual([
      ...[0xa0, 0xb0, 0xc0, 255],
      ...[0x40, 0x50, 0x60, 255],
      ...[0x10, 0x20, 0x30, 255],
    ]);
  });

  it("PCは横に256マス、スマホは横に114マスくらいで描く", () => {
    const draw = vi.fn();

    paintAt(1280, 720, draw);
    expect(draw.mock.lastCall?.[0]).toMatchObject({
      width: 256,
      height: 144,
      isPhone: false,
    });

    paintAt(390, 300, draw);
    expect(draw.mock.lastCall?.[0]).toMatchObject({
      width: 130,
      height: 100,
      isPhone: true,
    });
  });

  it("飾りなので、読み上げには出さない", () => {
    const { container } = paintAt(1280, 720, () => {});

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});
