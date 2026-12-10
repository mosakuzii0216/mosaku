import "./hiru.css";
import { LeafShadow } from "./LeafShadow";

// 昼の縁側。秋の昼下がり、障子越しの光が部屋に入る
export const hiru = {
  id: "hiru",
  label: "昼の縁側",
  // ブラウザの上の帯の色。hiru.cssでhtmlに塗る地の色にそろえる
  color: "#faf6ee",
  // 本文の奥で動くもの。障子に映る紅葉の影が、風に揺れる
  Motion: LeafShadow,
} as const;
