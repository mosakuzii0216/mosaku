import { Papers } from "../Papers";
import { ART } from "./art";

// 9字くらいで1房。40字を過ぎたら、書いた分だけ輪がゆっくり回る。1文で、葉か花が1枚
export const Mikan = ({ text }: { text: string }) => (
  <Papers text={text} art={ART} spin={Math.max(0, text.length - 40) * 0.6} />
);
