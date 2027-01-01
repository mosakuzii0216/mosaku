import "./toukousen.css";
import type { BrandTheme } from "../..";
import { Toukousen } from "./Toukousen";

// 等高線。上から見た絵。地図の上に、書いた分だけ道が伸びる
export const theme: BrandTheme = {
  id: "yamayama-toukousen",
  label: "等高線",
  color: "#0b1412",
  Motion: Toukousen,
};
