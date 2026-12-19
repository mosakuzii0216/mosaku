import "./yaei.css";
import { Campfire } from "./Campfire";

// 旅の野営。旅の途中の野営。焚き火の前で、今日歩いた道を書き留める
export const yaei = {
  id: "yaei",
  label: "旅の野営",
  // ブラウザの上の帯の色。yaei.cssでhtmlに塗る地の色にそろえる
  color: "#1a1410",
  // 本文の奥で動くもの。焚き火の炎と、昇っていく火の粉
  Motion: Campfire,
} as const;
