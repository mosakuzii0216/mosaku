import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Snowfall } from "./Snowfall";

// "11s"や"3.2px"のような、単位つきの値を数にする。単位が違うと、ブラウザは読まないので、NaNにする
const amount = (value: string, unit: string) =>
  value.endsWith(unit) ? parseFloat(value) : NaN;

const flakes = () => [...document.querySelectorAll<HTMLElement>(".flake")];
const custom = (el: HTMLElement, name: string) =>
  el.style.getPropertyValue(name);

describe("Snowfall", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Snowfall />);

    expect(document.querySelector(".snowfall")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("街灯の形は描かない。部品の中にあるのは、雪の粒だけ", () => {
    render(<Snowfall />);

    expect(document.querySelector(".snowfall svg")).toBeNull();
    expect(document.querySelector(".snowfall")!.children).toHaveLength(
      flakes().length,
    );
  });

  it("雪は40粒。動くものの50個までに収める", () => {
    render(<Snowfall />);

    expect(flakes()).toHaveLength(40);
    expect(flakes().length).toBeLessThanOrEqual(50);
  });

  it("粒は2〜4.6px。光の外でも見えるよう、濃さは0.55〜1", () => {
    render(<Snowfall />);

    for (const el of flakes()) {
      expect(parseFloat(el.style.width)).toBeGreaterThanOrEqual(2);
      expect(parseFloat(el.style.width)).toBeLessThanOrEqual(4.6);
      expect(Number(el.style.opacity)).toBeGreaterThanOrEqual(0.55);
      expect(Number(el.style.opacity)).toBeLessThanOrEqual(1);
    }
  });

  it("どの粒も、13〜22秒かけて、ゆっくり降る", () => {
    render(<Snowfall />);

    for (const el of flakes()) {
      const s = amount(el.style.animationDuration, "s");
      expect(s).toBeGreaterThanOrEqual(13);
      expect(s).toBeLessThanOrEqual(22);
    }
  });

  it("粒ごとに、降る途中から始める", () => {
    render(<Snowfall />);
    const delays = flakes().map((el) => amount(el.style.animationDelay, "s"));

    for (const delay of delays) expect(delay).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉に降る
    expect(new Set(delays).size).toBeGreaterThan(30);
  });

  it("開いた瞬間に、粒が斜めの線に並ばない", () => {
    render(<Snowfall />);
    // 横の位置と、降る途中のどこにいるか(0が上の端、1が下の端)
    const spots = flakes().map((el) => ({
      x: amount(custom(el, "--x"), "%") / 100,
      y:
        -amount(el.style.animationDelay, "s") /
        amount(el.style.animationDuration, "s"),
    }));

    // 線に並ぶと、隣の粒がすぐそばに来る。どの2粒も、画面の5%より離しておく
    spots.forEach((a, i) => {
      for (const b of spots.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.05);
      }
    });
  });

  it("粒は画面の幅いっぱいに散らばって、左右に流れる幅は4vwまで", () => {
    render(<Snowfall />);

    for (const el of flakes()) {
      const x = amount(custom(el, "--x"), "%");
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(100);
      const y = amount(custom(el, "--y"), "%");
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
      expect(Math.abs(amount(custom(el, "--drift"), "vw"))).toBeLessThanOrEqual(
        4,
      );
    }
  });

  it("横ゆれは、3〜8pxを、2.8〜5.8秒で往復する", () => {
    render(<Snowfall />);

    for (const el of flakes()) {
      const sway = amount(custom(el, "--sway"), "px");
      expect(sway).toBeGreaterThanOrEqual(3);
      expect(sway).toBeLessThanOrEqual(8);
      const s = amount(custom(el, "--sway-seconds"), "s");
      expect(s).toBeGreaterThanOrEqual(2.8);
      expect(s).toBeLessThanOrEqual(5.8);
    }
  });
});
