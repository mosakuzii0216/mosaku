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
  // 先頭の4つは、玄関の霧の森から一日の順。テーマを足すときは、そのあとに足す
  it("霧の森を先頭に、暁の丘・昼の縁側・夜の書斎と一日の順に並ぶ", () => {
    const labels = THEME_LIST.map((theme) => theme.label);

    expect(labels.slice(0, 4)).toEqual([
      "霧の森",
      "暁の丘",
      "昼の縁側",
      "夜の書斎",
    ]);
  });

  it.each(THEME_LIST)(
    "$labelの上の帯の色は、CSSでhtmlに塗る地の色と同じ",
    ({ id, color }) => {
      expect(color).toBe(groundColor(id));
    },
  );

  it("テーマの名前(id)は、ただの文字(string)ではなく、決まった名前のどれか", () => {
    // as constを忘れると、idがただのstringになって、名前の打ち間違いを型が教えてくれなくなる。
    // ここが外れると、npm testではなくbuildが止まる
    type Id = (typeof THEME_LIST)[number]["id"];
    expectTypeOf<string>().not.toExtend<Id>();
  });
});
