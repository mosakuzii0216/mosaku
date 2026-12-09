import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ForestLight } from "./ForestLight";

// "26s"のような秒の書き方を、数にする。sが無いとブラウザは読まないので、NaNにする
const seconds = (value: string) =>
  value.endsWith("s") ? parseFloat(value) : NaN;

// 光の粒を、大きさ(px)・昇る秒数・始まりのずれ(秒)にして並べる
const motes = () =>
  [...document.querySelectorAll<HTMLElement>(".mote")].map((el) => ({
    size: parseFloat(el.style.width),
    seconds: seconds(el.style.animationDuration),
    delay: seconds(el.style.animationDelay),
  }));

describe("ForestLightの光の粒", () => {
  it("光の粒を40個、星より少し大きくちりばめる", () => {
    render(<ForestLight />);

    expect(motes()).toHaveLength(40);
    // 星は1〜3px。粒は2〜4px
    for (const { size } of motes()) {
      expect(size).toBeGreaterThanOrEqual(2);
      expect(size).toBeLessThanOrEqual(4);
    }
  });

  it("飾りなので、読み上げには出さない", () => {
    render(<ForestLight />);

    expect(document.querySelector(".sky")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("大きい粒ほど、速く昇る", () => {
    render(<ForestLight />);
    const list = motes();

    // 大きさが2通り以上ないと、比べられない
    expect(new Set(list.map((mote) => mote.size)).size).toBeGreaterThan(1);
    for (const a of list) {
      for (const b of list) {
        if (a.size > b.size) expect(a.seconds).toBeLessThan(b.seconds);
      }
    }
  });

  it("どの粒も、15〜30秒かけてゆっくり昇る", () => {
    render(<ForestLight />);

    for (const { seconds } of motes()) {
      expect(seconds).toBeGreaterThanOrEqual(15);
      expect(seconds).toBeLessThanOrEqual(30);
    }
  });

  it("粒ごとに、昇る途中から始める", () => {
    render(<ForestLight />);
    const delays = motes().map((mote) => mote.delay);

    // マイナスのずれにすると、途中から始まる
    for (const delay of delays) expect(delay).toBeLessThanOrEqual(0);
    // みんな同じずれだと、一斉に現れて一斉に消える
    expect(new Set(delays).size).toBeGreaterThan(30);
  });

  it("光の粒は、筋と同じミント・クリーム・桃色を順にまとう", () => {
    render(<ForestLight />);
    const colors = [...document.querySelectorAll<HTMLElement>(".mote")].map(
      (el) => el.style.background,
    );

    expect(colors.slice(0, 6)).toEqual([
      "#d4fae9",
      "#fff4d2",
      "#ffd9c6",
      "#d4fae9",
      "#fff4d2",
      "#ffd9c6",
    ]);
  });
});

describe("ForestLightの光の筋", () => {
  // 光の筋の形(mask-image)と色(background)
  const rays = () => [...document.querySelectorAll<HTMLElement>(".ray")];

  it("アイコンと同じく、左上から右下へ差す「\\」の向き(68度の帯)で差す", () => {
    render(<ForestLight />);

    expect(rays()).toHaveLength(3);
    for (const ray of rays()) {
      expect(ray.style.maskImage).toMatch(/^linear-gradient\(68deg,/);
    }
  });

  it("筋に沿って上は白く、下はミント・クリーム・桃色に分かれる", () => {
    render(<ForestLight />);
    const colors = rays().map((ray) => ray.style.background);

    // 帯と直角の158度が、筋に沿う向き。そこを白から色へ変える
    for (const color of colors) {
      expect(color).toMatch(/^linear-gradient\(158deg, rgba\(255, 255, 255,/);
    }
    expect(colors[0]).toContain("110, 236, 190");
    expect(colors[1]).toContain("255, 236, 165");
    expect(colors[2]).toContain("255, 150, 112");
  });
});
