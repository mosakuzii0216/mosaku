import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Seabed } from "./Seabed";

// "16s"や"3.2px"のような、単位つきの値を数にする。単位が違うと、ブラウザは読まないので、NaNにする
const amount = (value: string, unit: string) =>
  value.endsWith(unit) ? parseFloat(value) : NaN;

const all = (name: string) => [
  ...document.querySelectorAll<HTMLElement>(`.soko-sea .${name}`),
];
const custom = (el: HTMLElement, name: string) =>
  el.style.getPropertyValue(name);
const seconds = (el: HTMLElement) => amount(el.style.animationDuration, "s");
const delay = (el: HTMLElement) => amount(el.style.animationDelay, "s");

describe("Seabed", () => {
  it("飾りなので、読み上げには出さない", () => {
    render(<Seabed />);

    expect(document.querySelector(".soko-sea")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("光の形は描かない。中にあるのは、波と光る粒と泡だけ", () => {
    render(<Seabed />);

    expect(document.querySelector(".soko-sea svg")).toBeNull();
    expect(document.querySelector(".soko-sea")!.children).toHaveLength(
      all("soko-wave").length +
        all("soko-spark").length +
        all("soko-bubble").length,
    );
  });

  it("波2つ・光る粒16・泡24。動くものは、合わせて50個までに収める", () => {
    render(<Seabed />);

    expect(all("soko-wave")).toHaveLength(2);
    expect(all("soko-spark")).toHaveLength(16);
    expect(all("soko-bubble")).toHaveLength(24);
    expect(
      document.querySelector(".soko-sea")!.children.length,
    ).toBeLessThanOrEqual(50);
  });

  it("2つの波は、違う秒数で寄せる。同じだと、いつも一緒に寄せる", () => {
    render(<Seabed />);
    const [a, b] = all("soko-wave").map(seconds);

    for (const s of [a, b]) {
      expect(s).toBeGreaterThanOrEqual(8);
      expect(s).toBeLessThanOrEqual(14);
    }
    expect(a).not.toBe(b);
  });

  it("光る粒は、波1つに8つずつ。その波と同じ秒数で光る", () => {
    render(<Seabed />);
    const waves = all("soko-wave").map(seconds);

    for (const s of waves) {
      expect(all("soko-spark").filter((el) => seconds(el) === s)).toHaveLength(
        8,
      );
    }
  });

  it("光る粒は、画面の下の端の近くにだけ出る", () => {
    render(<Seabed />);

    for (const el of all("soko-spark")) {
      const x = amount(custom(el, "--x"), "%");
      expect(x).toBeGreaterThanOrEqual(2);
      expect(x).toBeLessThanOrEqual(98);
      const y = amount(custom(el, "--y"), "%");
      expect(y).toBeGreaterThanOrEqual(88);
      expect(y).toBeLessThanOrEqual(97);
    }
  });

  it("波も粒も、開いたときから回っている(ずれは0以下)", () => {
    render(<Seabed />);

    for (const el of [...all("soko-wave"), ...all("soko-spark")]) {
      expect(delay(el)).toBeLessThanOrEqual(0);
    }
  });

  it("泡は2.5〜5.5pxの小さな粒で、16〜28秒かけて、ゆっくりのぼる", () => {
    render(<Seabed />);

    for (const el of all("soko-bubble")) {
      expect(parseFloat(el.style.width)).toBeGreaterThanOrEqual(2.5);
      expect(parseFloat(el.style.width)).toBeLessThanOrEqual(5.5);
      expect(seconds(el)).toBeGreaterThanOrEqual(16);
      expect(seconds(el)).toBeLessThanOrEqual(28);
    }
  });

  it("泡ごとに、のぼる途中から始める", () => {
    render(<Seabed />);
    const delays = all("soko-bubble").map(delay);

    for (const d of delays) expect(d).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉にのぼる
    expect(new Set(delays).size).toBeGreaterThan(20);
  });

  it("開いた瞬間に、泡が斜めの線に並ばない", () => {
    render(<Seabed />);
    // 横の位置と、のぼる途中のどこにいるか(0が底、1が上の端)
    const spots = all("soko-bubble").map((el) => ({
      x: amount(custom(el, "--x"), "%") / 100,
      y: -delay(el) / seconds(el),
    }));

    // 線に並ぶと、隣の泡がすぐそばに来る。どの2つも、画面の8%より離しておく
    spots.forEach((a, i) => {
      for (const b of spots.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.08);
      }
    });
  });

  it("泡は画面の幅いっぱいに散って、左右へ流れる幅は3vwまで", () => {
    render(<Seabed />);

    for (const el of all("soko-bubble")) {
      const x = amount(custom(el, "--x"), "%");
      expect(x).toBeGreaterThanOrEqual(3);
      expect(x).toBeLessThanOrEqual(97);
      expect(Math.abs(amount(custom(el, "--drift"), "vw"))).toBeLessThanOrEqual(
        3,
      );
    }
  });

  it("横ゆれは、2〜5pxを、2.2〜4.2秒で往復する", () => {
    render(<Seabed />);

    for (const el of all("soko-bubble")) {
      const wobble = amount(custom(el, "--wobble"), "px");
      expect(wobble).toBeGreaterThanOrEqual(2);
      expect(wobble).toBeLessThanOrEqual(5);
      const s = amount(custom(el, "--wobble-seconds"), "s");
      expect(s).toBeGreaterThanOrEqual(2.2);
      expect(s).toBeLessThanOrEqual(4.2);
    }
  });
});
