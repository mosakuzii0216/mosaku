import "./soda.css";
import type { BrandTheme } from "../..";
import { Soda } from "./Soda";

// クリームソーダ。緑の波が、下から1枚ずつ重なる
export const theme: BrandTheme = {
  id: "irogami-soda",
  label: "クリームソーダ",
  color: "#0b2b27",
  Motion: Soda,
};
