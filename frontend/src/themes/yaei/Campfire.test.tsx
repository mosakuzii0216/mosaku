import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Campfire } from "./Campfire";

// "11s"のような秒の書き方を、数にする。sが無いとブラウザは読まないので、NaNにする
const seconds = (value: string) =>
  value.endsWith("s") ? parseFloat(value) : NaN;

const embers = () => [...document.querySelectorAll<HTMLElement>(".ember")];

describe("Campfire", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Campfire />);

    expect(document.querySelector(".camp")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("火の粉は14個。星より少し大きい2〜3px", () => {
    render(<Campfire />);

    expect(embers()).toHaveLength(14);
    for (const el of embers()) {
      expect(parseFloat(el.style.width)).toBeGreaterThanOrEqual(2);
      expect(parseFloat(el.style.width)).toBeLessThanOrEqual(3);
    }
  });

  it("どの火の粉も、9〜14秒かけてゆっくり昇る", () => {
    render(<Campfire />);

    for (const el of embers()) {
      const s = seconds(el.style.animationDuration);
      expect(s).toBeGreaterThanOrEqual(9);
      expect(s).toBeLessThanOrEqual(14);
    }
  });

  it("火の粉ごとに、昇る途中から始める", () => {
    render(<Campfire />);
    const delays = embers().map((el) => seconds(el.style.animationDelay));

    for (const delay of delays) expect(delay).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉に昇る
    expect(new Set(delays).size).toBeGreaterThan(10);
  });

  it("火の粉は、炎のすぐ上から出て、流れる幅も小さい", () => {
    render(<Campfire />);

    for (const el of embers()) {
      // left: calc(50% + 12px) の12を取り出す
      const x = parseFloat(el.style.left.match(/([-\d.]+)px/)![1]);
      const drift = parseFloat(el.style.getPropertyValue("--drift"));
      expect(Math.abs(x)).toBeLessThanOrEqual(24);
      expect(Math.abs(drift)).toBeLessThanOrEqual(30);
    }
  });

  it("炎は、defsで名前を付けた色で塗る", () => {
    render(<Campfire />);
    // 名前を打ち間違えると、エラーにならずに、炎が消えるだけになる
    const fill = document.querySelector(".flame")!.getAttribute("fill");
    const names = [...document.querySelectorAll("defs [id]")].map(
      (el) => `url(#${el.id})`,
    );

    expect(names).toEqual([fill]);
  });
});
