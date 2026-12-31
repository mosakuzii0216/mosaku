import { Papers } from "../Papers";
import { ART } from "./art";

// 8字くらいで、ぶどうが1粒。1文で、葉か花が1枚
export const Budou = ({ text }: { text: string }) => (
  <Papers text={text} art={ART} />
);
