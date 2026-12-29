import "./yoake.css";
import type { BrandTheme } from "../..";
import { Yoake } from "./Yoake";

// よあけ。夜から始まって、書くうちに朝になる
export const theme: BrandTheme = {
  id: "anokoro-yoake",
  label: "よあけ",
  color: "#0c0d17",
  Motion: Yoake,
};
