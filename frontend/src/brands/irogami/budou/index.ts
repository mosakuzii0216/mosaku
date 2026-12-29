import "./budou.css";
import type { BrandTheme } from "../..";
import { Budou } from "./Budou";

// ぶどう。紫の夜に、実がひと粒ずつ増えていく
export const theme: BrandTheme = {
  id: "irogami-budou",
  label: "ぶどう",
  color: "#241a38",
  Motion: Budou,
};
