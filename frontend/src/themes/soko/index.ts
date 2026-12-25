import "./soko.css";
import { Lamp } from "./Lamp";

// 海の底。光の届かない深さ。自分の灯りだけをたよりに書く
export const soko = {
  id: "soko",
  label: "海の底",
  // ブラウザの上の帯の色。soko.cssでhtmlに塗る地の色にそろえる
  color: "#0a1a24",
  // 本文の奥で動くもの。自分の灯りと、その光の中をゆっくり沈む、マリンスノー
  Motion: Lamp,
} as const;
