import "./komichi.css";
import { Snowfall } from "./Snowfall";

// 雪の小径。雪の降る小径に、街灯がひとつ。光の中に入った雪だけが、白く光る
export const komichi = {
  id: "komichi",
  label: "雪の小径",
  // ブラウザの上の帯の色。komichi.cssでhtmlに塗る地の色にそろえる
  color: "#121723",
  // 本文の奥で動くもの。降る雪。街灯の光の中でだけ、明るく見える
  Motion: Snowfall,
} as const;
