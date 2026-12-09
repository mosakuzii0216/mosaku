import "./yoru.css";
import { NightSky } from "./NightSky";

// 夜の書斎。灯りを落とした部屋に、暖かい字と金の差し色。
export const yoru = {
  id: "yoru",
  label: "夜の書斎",
  // ブラウザの上の帯の色。yoru.cssでhtmlに塗る地の色にそろえる
  color: "#141720",
  // 本文の奥で動くもの。またたく星と、たまに流れる流れ星
  Motion: NightSky,
} as const;
