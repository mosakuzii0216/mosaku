import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BRANDS } from "./brands";
import { ThemeSwitch } from "./ThemeSwitch";
import { THEME_LIST } from "./themes";

describe("ThemeSwitch", () => {
  it("テーマの一覧の順に、1つずつ並べる。ブランドのテーマは、そのあと", () => {
    render(<ThemeSwitch theme="yoru" onChange={() => {}} />);

    const labels = screen.getAllByRole("button").map((b) => b.textContent);
    const all = [...THEME_LIST, ...BRANDS.flatMap((brand) => brand.themes)];
    expect(labels).toEqual(all.map((theme) => theme.label));
  });

  it("テーマのあるブランドの、名前を出す", () => {
    const { container } = render(
      <ThemeSwitch theme="yoru" onChange={() => {}} />,
    );

    const names = [...container.querySelectorAll(".theme-brand")];
    expect(names.map((name) => name.textContent)).toEqual(
      BRANDS.map((brand) => brand.id),
    );
  });

  it("選択中のテーマにis-activeが付く", () => {
    render(<ThemeSwitch theme="mori" onChange={() => {}} />);

    expect(screen.getByRole("button", { name: "霧の森" })).toHaveClass(
      "is-active",
    );
    expect(screen.getByRole("button", { name: "昼の縁側" })).not.toHaveClass(
      "is-active",
    );
  });

  it("押すとonChangeにそのテーマが渡る", async () => {
    const onChange = vi.fn();
    render(<ThemeSwitch theme="yoru" onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "霧の森" }));

    expect(onChange).toHaveBeenCalledWith("mori");
  });

  // 印を目当てに、CSSがボタンごとにそのテーマの空を描く
  it("ボタンに、そのテーマの印を付ける", () => {
    render(<ThemeSwitch theme="mori" onChange={() => {}} />);

    const button = screen.getByRole("button", { name: "暁の丘" });
    expect(button).toHaveAttribute("data-theme", "asa");
  });
});
