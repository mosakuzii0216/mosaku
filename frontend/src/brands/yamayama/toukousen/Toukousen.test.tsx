import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Toukousen } from "./Toukousen";

const signs = (text: string) =>
  render(<Toukousen text={text} />).container.querySelectorAll(".road-sign");

describe("等高線", () => {
  it("はじめの場所に1つ、そのあと1文ごとに1つ、道に印を残す", () => {
    expect(signs("")).toHaveLength(1);
    expect(signs("朝だ。眠い。まだ書く")).toHaveLength(3);
  });

  it("飾りなので、読み上げには出さない", () => {
    const { container } = render(<Toukousen text="" />);

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});
