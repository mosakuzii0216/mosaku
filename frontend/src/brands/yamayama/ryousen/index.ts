import "./ryousen.css";
import type { BrandTheme } from "../..";
import { Ryousen } from "./Ryousen";

// 稜線。横から見た絵。平らな線が、書くうちに山になる
export const theme: BrandTheme = {
  id: "yamayama-ryousen",
  label: "稜線",
  color: "#0f1012",
  Motion: Ryousen,
};
