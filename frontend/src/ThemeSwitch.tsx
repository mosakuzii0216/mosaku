import type { Theme } from "./theme";
import { THEME_LIST } from "./themes";

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

export function ThemeSwitch({ theme, onChange }: Props) {
  return (
    <div className="theme-switch">
      {THEME_LIST.map(({ id, label }) => (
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
}
