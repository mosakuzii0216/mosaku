import "./michi.css";
import type { BrandTheme } from "../..";
import { Michi } from "./Michi";

// みち。1字で1歩、旅人が知らない土地を歩いていく
export const theme: BrandTheme = {
  id: "anokoro-michi",
  label: "みち",
  color: "#0b1716",
  Motion: Michi,
};
