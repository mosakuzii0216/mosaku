import "./soko.css";
import { Seabed } from "./Seabed";

// 海の底。光の届かない深さ。自分の灯りだけをたよりに書く
export const soko = {
  id: "soko",
  label: "海の底",
  // ブラウザの上の帯の色。soko.cssでhtmlに塗る地の色にそろえる
  color: "#0a1a24",
  // 本文の奥で動くもの。底で寄せては返す夜光の波と、上へのぼっていく泡
  Motion: Seabed,
} as const;
