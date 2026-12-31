import "./hoshi.css";
import type { BrandTheme } from "../..";
import { Hoshi } from "./Hoshi";

// ほし。大きな星が、書いた分だけ回る
export const theme: BrandTheme = {
  id: "anokoro-hoshi",
  label: "ほし",
  color: "#120b20",
  Motion: Hoshi,
};
