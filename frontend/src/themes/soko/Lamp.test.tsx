import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Lamp } from "./Lamp";

// "30s"や"3.2vmin"のような、単位つきの値を数にする。単位が違うと、ブラウザは読まないので、NaNにする
const amount = (value: string, unit: string) =>
  value.endsWith(unit) ? parseFloat(value) : NaN;

const snows = () => [...document.querySelectorAll<HTMLElement>(".abyss-snow")];
const custom = (el: HTMLElement, name: string) =>
  el.style.getPropertyValue(name);

describe("Lamp", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Lamp />);

    expect(document.querySelector(".abyss")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("灯りの形は描かない。光は、広い明るみと手もとの灯りの2枚", () => {
    render(<Lamp />);

    expect(document.querySelector(".abyss svg")).toBeNull();
    for (const name of [".abyss-halo", ".abyss-flame"]) {
      expect(document.querySelectorAll(`.abyss ${name}`)).toHaveLength(1);
    }
  });

  it("マリンスノーは34個。1.6〜3.4pxの小さな粒", () => {
    render(<Lamp />);

    expect(snows()).toHaveLength(34);
    for (const el of snows()) {
      expect(parseFloat(el.style.width)).toBeGreaterThanOrEqual(1.6);
      expect(parseFloat(el.style.width)).toBeLessThanOrEqual(3.4);
    }
  });

  it("動くものは、灯り2枚と粒を合わせて、50個までに収める", () => {
    render(<Lamp />);

    const moving = document.querySelectorAll(
      ".abyss .abyss-halo, .abyss .abyss-flame, .abyss .abyss-snow",
    );
    expect(moving.length).toBeLessThanOrEqual(50);
  });

  it("どの粒も、22〜38秒かけてゆっくり沈む", () => {
    render(<Lamp />);

    for (const el of snows()) {
      const s = amount(el.style.animationDuration, "s");
      expect(s).toBeGreaterThanOrEqual(22);
      expect(s).toBeLessThanOrEqual(38);
    }
  });

  it("粒ごとに、沈む途中から始める", () => {
    render(<Lamp />);
    const delays = snows().map((el) => amount(el.style.animationDelay, "s"));

    for (const delay of delays) expect(delay).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉に沈む
    expect(new Set(delays).size).toBeGreaterThan(30);
  });

  it("粒は、画面の幅いっぱいに散って、左右へ5vminまでしか流れない", () => {
    render(<Lamp />);

    for (const el of snows()) {
      const x = amount(custom(el, "--x"), "vw");
      expect(x).toBeGreaterThanOrEqual(2);
      expect(x).toBeLessThanOrEqual(98);
      expect(
        Math.abs(amount(custom(el, "--drift"), "vmin")),
      ).toBeLessThanOrEqual(5.01);
    }
  });
});
