import "./mikan.css";
import type { BrandTheme } from "../..";
import { Mikan } from "./Mikan";

// みかん。空の輪に、房がひとつずつ入る
export const theme: BrandTheme = {
  id: "irogami-mikan",
  label: "みかん",
  color: "#2e1610",
  Motion: Mikan,
};
