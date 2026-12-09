import { THEME_LIST } from "./themes";

// テーマの名前(id)。並びと中身は、themes/index.tsの一覧で決める
export type Theme = (typeof THEME_LIST)[number]["id"];
export const THEMES = THEME_LIST.map((theme) => theme.id);

// 名前から、そのテーマ(表示名・上の帯の色・動き)を引く
export const themeOf = (id: Theme) =>
  THEME_LIST.find((theme) => theme.id === id)!;

const STORAGE_KEY = "mosaku-theme";
// 初めて開いた人は霧の森から。index.htmlの先読みも同じ値にそろえる
const DEFAULT_THEME: Theme = "mori";

export function readTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  // 昼は前、lightという名前だった。その端末は、昼の縁側として読む
  if (saved === "light") return "hiru";
  return THEMES.includes(saved as Theme) ? (saved as Theme) : DEFAULT_THEME;
}

export function applyTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme);
  document.documentElement.setAttribute("data-theme", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", themeOf(theme).color);
}
