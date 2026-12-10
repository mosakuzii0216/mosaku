import { describe, it, expect, expectTypeOf } from "vitest";
import { THEME_LIST } from ".";

// テーマのフォルダにあるCSS。{ "./misaki/misaki.css": 中身 } の形
const themeCss = import.meta.glob<string>("./*/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

// テーマのCSSで、htmlに塗る地の色。backgroundを書いていなければ、--bgの色
const groundColor = (id: string) => {
  const css = themeCss[`./${id}/${id}.css`] ?? "";
  const tokens = css.split(`:root[data-theme="${id}"] {`)[1]?.split("}")[0];
  const background = tokens?.match(/\n {2}background: (#[0-9a-f]{6});/);
  return (background ?? tokens?.match(/--bg: (#[0-9a-f]{6});/))?.[1];
};

describe("テーマの一覧", () => {
  it("霧の森を先頭に、暁の丘・昼の縁側・夜の書斎と一日の順に並べ、岬の灯台はそのあと", () => {
    expect(THEME_LIST.map((theme) => theme.label)).toEqual([
      "霧の森",
      "暁の丘",
      "昼の縁側",
      "夜の書斎",
      "岬の灯台",
    ]);
  });

  it.each(THEME_LIST)(
    "$labelの上の帯の色は、CSSでhtmlに塗る地の色と同じ",
    ({ id, color }) => {
      expect(color).toBe(groundColor(id));
    },
  );

  it("テーマの名前(id)は、ただの文字(string)ではなく、決まった5つのどれか", () => {
    // as constを忘れると、idがただのstringになって、名前の打ち間違いを型が教えてくれなくなる。
    // ここが外れると、npm testではなくbuildが止まる
    type Id = (typeof THEME_LIST)[number]["id"];
    expectTypeOf<Id>().toEqualTypeOf<
      "mori" | "asa" | "hiru" | "yoru" | "misaki"
    >();
  });

  it("本文の奥で動くものは、どのテーマにもある", () => {
    const moving = THEME_LIST.filter((theme) => theme.Motion !== null);

    expect(moving.map((theme) => theme.id)).toEqual([
      "mori",
      "asa",
      "hiru",
      "yoru",
      "misaki",
    ]);
  });
});
