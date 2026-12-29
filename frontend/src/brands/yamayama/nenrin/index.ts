import "./nenrin.css";
import type { BrandTheme } from "../..";
import { Nenrin } from "./Nenrin";

// 年輪。断面の絵。1本の線が、渦を巻いて太くなる
export const theme: BrandTheme = {
  id: "yamayama-nenrin",
  label: "年輪",
  color: "#1c130e",
  Motion: Nenrin,
};
