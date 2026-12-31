import { Papers } from "../Papers";
import { ART } from "./art";

// 書くと、波がせり上がって泡がのぼる。1文ごとに、アイス・さくらんぼ・レモンがのる
export const Soda = ({ text }: { text: string }) => (
  <Papers text={text} art={ART} />
);
