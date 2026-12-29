import { Fragment } from "react";
import { BRANDS } from "./brands";
import type { Theme } from "./theme";
import { THEME_LIST } from "./themes";

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

type Tile = { id: Theme; label: string };

export function ThemeSwitch({ theme, onChange }: Props) {
  const tiles = (themes: readonly Tile[]) => (
    <div className="theme-switch">
      {themes.map(({ id, label }) => (
        <button
          key={id}
          className={id === theme ? "is-active" : ""}
          data-theme={id}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {tiles(THEME_LIST)}
      {/* 新しいブランドのテーマは、前からある8つの下に、ブランドの名前を付けて並べる */}
      {BRANDS.map((brand) => (
        <Fragment key={brand.id}>
          <p className="theme-brand">{brand.id}</p>
          {tiles(brand.themes)}
        </Fragment>
      ))}
    </>
  );
}
