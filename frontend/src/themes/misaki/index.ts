import "./misaki.css";
import { Lighthouse } from "./Lighthouse";

// 岬の灯台。暗い海を、岬の灯台の光がゆっくり撫でていく
export const misaki = {
  id: "misaki",
  label: "岬の灯台",
  // ブラウザの上の帯の色。misaki.cssでhtmlに塗る地の色にそろえる
  color: "#172b47",
  // 本文の奥で動くもの。灯台と12秒で一回りする光の筋
  Motion: Lighthouse,
} as const;
