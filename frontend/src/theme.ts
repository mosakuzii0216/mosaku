import { BRANDS, type BrandTheme } from "./brands";
import { THEME_LIST } from "./themes";

// 前からある8つと、新しいブランドのテーマ
const ALL = [...THEME_LIST, ...BRANDS.flatMap((brand) => brand.themes)];

// テーマの名前(id)。並びと中身は、themes/index.tsの一覧と、brands/のフォルダで決める
export type Theme = (typeof THEME_LIST)[number]["id"] | BrandTheme["id"];
export const THEMES: Theme[] = ALL.map((theme) => theme.id);

// 名前から、そのテーマ(表示名・上の帯の色・動き)を引く
export const themeOf = (id: Theme) => ALL.find((theme) => theme.id === id)!;

const STORAGE_KEY = "mosaku-theme";
// ブランドのテーマの、色と字。index.htmlの先読みが、次に開いたときに使う
const LOOK_KEY = "mosaku-look";
// 初めて開いた人は霧の森から。index.htmlの先読みも同じ値にそろえる
const DEFAULT_THEME: Theme = "mori";

export function readTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  // 昼は前、lightという名前だった。その端末は、昼の縁側として読む
  if (saved === "light") return "hiru";
  return THEMES.includes(saved as Theme) ? (saved as Theme) : DEFAULT_THEME;
}

// ブランドの字を読み込む。index.htmlの先読みがもう読んでいたら、何もしない
function loadFont(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.append(link);
}

export function applyTheme(theme: Theme) {
  const { color } = themeOf(theme);
  localStorage.setItem(STORAGE_KEY, theme);
  document.documentElement.setAttribute("data-theme", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", color);

  const brand = BRANDS.find(({ id }) => theme.startsWith(`${id}-`));
  if (!brand) return;
  const { font } = brand;
  localStorage.setItem(LOOK_KEY, JSON.stringify({ theme, color, font }));
  loadFont(font);
}
