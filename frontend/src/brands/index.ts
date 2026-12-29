import type { ComponentType } from "react";

// 新しいテーマの集まり(ブランド)。同じブランドのテーマは、字とボタンの形と、絵の描き方がそろう。
// 前からある8つ(themes/)は、どのブランドにも入れない
type BrandId = "anokoro" | "irogami" | "yamayama";

export type Brand = {
  id: BrandId;
  // ブランドの字(Google FontsのURL)。そのブランドのテーマを選んだときだけ読み込む
  font: string;
};

export type BrandTheme = {
  // ブランドの名前から始める(anokoro-yoakeなど)。ブランドのCSSは、この頭を目当てに形を当てる
  id: `${BrandId}-${string}`;
  label: string;
  // ブラウザの上の帯の色。CSSの--bgにそろえる
  color: string;
  // 本文の奥の絵。書いた字(text)で変わる
  Motion: ComponentType<{ text: string }>;
};

// フォルダを置くだけで入る。テーマをいくつ同時に足しても、書き換えるファイルが重ならない
const brands = import.meta.glob<Brand>("./*/index.ts", {
  eager: true,
  import: "brand",
});
const themes = import.meta.glob<BrandTheme>("./*/*/index.ts", {
  eager: true,
  import: "theme",
});

// 並びは、フォルダの名前の順。テーマがまだ1つも無いブランドは出さない
export const BRANDS = Object.values(brands)
  .map((brand) => ({
    ...brand,
    themes: Object.values(themes).filter(({ id }) =>
      id.startsWith(`${brand.id}-`),
    ),
  }))
  .filter((brand) => brand.themes.length > 0);
