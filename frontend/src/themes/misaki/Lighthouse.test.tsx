import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Lighthouse } from "./Lighthouse";

// 灯の真ん中の位置
const lampCenter = () => {
  const lamp = document.querySelector(".lamp circle")!;
  return {
    x: Number(lamp.getAttribute("cx")),
    y: Number(lamp.getAttribute("cy")),
  };
};

// 光の筋の形(pathのd)に書いた点を、書いた順に{ x, y }で取り出す
const beamPoints = () => {
  const d = document.querySelector(".beam")!.getAttribute("d")!;
  return [...d.matchAll(/(-?\d+) (-?\d+)/g)].map(([, x, y]) => ({
    x: Number(x),
    y: Number(y),
  }));
};

describe("Lighthouse", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Lighthouse />);

    expect(document.querySelector(".cape")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("光の筋は、灯の真ん中から出る", () => {
    render(<Lighthouse />);
    const lamp = lampCenter();
    const points = beamPoints();
    // 灯の側の2点は、最初と最後に書いてある
    const [start, end] = [points[0], points[points.length - 1]];

    // 2点とも灯の真上と真下にあって、真ん中が灯の高さ
    expect(start.x).toBe(lamp.x);
    expect(end.x).toBe(lamp.x);
    expect((start.y + end.y) / 2).toBe(lamp.y);
  });

  it("光の筋は、灯の高さのまま、左へまっすぐ伸びる", () => {
    render(<Lighthouse />);
    const lamp = lampCenter();
    // 遠い側の2点は、間に書いてある
    const [top, bottom] = beamPoints().slice(1, -1);

    // 2点とも灯より左で、真ん中が灯の高さ。
    // こうしておくと、筋の右の端の真ん中が、ちょうど灯になる
    expect(top.x).toBeLessThan(lamp.x);
    expect(bottom.x).toBe(top.x);
    expect((top.y + bottom.y) / 2).toBe(lamp.y);
  });

  it("光の筋と灯は、defsで名前を付けた色で塗る", () => {
    render(<Lighthouse />);
    // 名前を打ち間違えると、エラーにならずに、筋や灯が消えるだけになる
    const fills = [".beam", ".lamp circle"].map((selector) =>
      document.querySelector(selector)!.getAttribute("fill"),
    );
    const names = [...document.querySelectorAll("defs [id]")].map(
      (el) => `url(#${el.id})`,
    );

    expect(names).toEqual(fills);
  });
});
