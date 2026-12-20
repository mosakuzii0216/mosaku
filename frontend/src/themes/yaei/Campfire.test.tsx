import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Campfire } from "./Campfire";

// "11s"や"3.2vmin"のような、単位つきの値を数にする。単位が違うと、ブラウザは読まないので、NaNにする
const amount = (value: string, unit: string) =>
  value.endsWith(unit) ? parseFloat(value) : NaN;

const embers = () => [...document.querySelectorAll<HTMLElement>(".ember")];
const custom = (el: HTMLElement, name: string) =>
  el.style.getPropertyValue(name);

describe("Campfire", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Campfire />);

    expect(document.querySelector(".camp")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("火の形は描かない。光は、広い明かり・赤み・熱い芯の3枚", () => {
    render(<Campfire />);

    expect(document.querySelector(".camp svg")).toBeNull();
    for (const name of [".bed", ".core", ".hot"]) {
      expect(document.querySelectorAll(`.camp ${name}`)).toHaveLength(1);
    }
  });

  it("火の粉は38個。星より少し大きい2.2〜4.2px", () => {
    render(<Campfire />);

    expect(embers()).toHaveLength(38);
    for (const el of embers()) {
      expect(parseFloat(el.style.width)).toBeGreaterThanOrEqual(2.2);
      expect(parseFloat(el.style.width)).toBeLessThanOrEqual(4.2);
    }
  });

  it("動くものは、光3枚と火の粉を合わせて、50個までに収める", () => {
    render(<Campfire />);

    const moving = document.querySelectorAll(
      ".camp .bed, .camp .core, .camp .hot, .camp .ember",
    );
    expect(moving.length).toBeLessThanOrEqual(50);
  });

  it("どの火の粉も、8〜14秒かけて昇る", () => {
    render(<Campfire />);

    for (const el of embers()) {
      const s = amount(el.style.animationDuration, "s");
      expect(s).toBeGreaterThanOrEqual(8);
      expect(s).toBeLessThanOrEqual(14);
    }
  });

  it("火の粉ごとに、昇る途中から始める", () => {
    render(<Campfire />);
    const delays = embers().map((el) => amount(el.style.animationDelay, "s"));

    for (const delay of delays) expect(delay).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉に昇る
    expect(new Set(delays).size).toBeGreaterThan(30);
  });

  it("火の粉は、真ん中の近くから出て、画面の5〜9割の高さまで昇る", () => {
    render(<Campfire />);

    for (const el of embers()) {
      expect(Math.abs(amount(custom(el, "--x"), "vmin"))).toBeLessThanOrEqual(
        11,
      );
      // 流れる幅は、左へ18vminから、右へ34vminまで(少し右へ流れる)
      const drift = amount(custom(el, "--drift"), "vmin");
      expect(drift).toBeGreaterThanOrEqual(-18.2);
      expect(drift).toBeLessThanOrEqual(33.8);
      const rise = amount(custom(el, "--rise"), "vh");
      expect(rise).toBeGreaterThanOrEqual(56);
      expect(rise).toBeLessThanOrEqual(86);
    }
  });

  it("横ゆれは、3〜8pxを、2〜5秒で往復する", () => {
    render(<Campfire />);

    for (const el of embers()) {
      const sway = amount(custom(el, "--sway"), "px");
      expect(sway).toBeGreaterThanOrEqual(3);
      expect(sway).toBeLessThanOrEqual(8);
      const s = amount(custom(el, "--sway-seconds"), "s");
      expect(s).toBeGreaterThanOrEqual(2);
      expect(s).toBeLessThanOrEqual(5);
    }
  });
});
