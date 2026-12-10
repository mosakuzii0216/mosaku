import "./asa.css";
import { DawnSky } from "./DawnSky";

// 暁の丘。日の出前の丘に立って、明けていく空と、まだ眠っている街を見る
export const asa = {
  id: "asa",
  label: "暁の丘",
  // ブラウザの上の帯の色。asa.cssでhtmlに塗る地の色にそろえる
  color: "#1b1a30",
  // 本文の奥で動くもの。開いてから10分かけて夜が明け、星が1つずつ消える
  Motion: DawnSky,
} as const;
