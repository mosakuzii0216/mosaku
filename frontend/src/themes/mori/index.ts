import "./mori.css";
import { ForestLight } from "./ForestLight";

// 霧の森。夜明けの前の森に、杏色の光が差す
export const mori = {
  id: "mori",
  label: "霧の森",
  // ブラウザの上の帯の色。mori.cssでhtmlに塗る地の色にそろえる
  color: "#1b322c",
  // 本文の奥で動くもの。左上から差す光の筋と光の中を舞う粒
  Motion: ForestLight,
} as const;
