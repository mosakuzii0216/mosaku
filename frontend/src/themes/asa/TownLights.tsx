import { scatter } from "../../sky/stars";

// 街の灯1つ。左右どちらの余白の、どこに、どんな灯がともるか
type Light = {
  side: "left" | "right";
  x: number; // 横の位置。0が画面の端、1が本文の際
  y: number; // 縦の位置(%)。0が地平、100が画面の下の端
  width: number; // 灯の幅(px)。横に長い窓もある
  street: boolean; // 街灯。窓の灯と違って、ずっとついている
  seconds: number; // 一回りの秒数
  delay: number; // 一回りの始まりのずれ(秒)。マイナスにすると、途中から始まる
};

// 街の灯を30個ちりばめる。開き直しても、同じ街になる
const LIGHTS = Array.from({ length: 30 }, (_, i): Light => {
  // 5つに1つは街灯。左右に3つずつ
  const street = i % 5 === 2;
  return {
    side: i % 2 === 0 ? "left" : "right",
    x: 0.03 + scatter(i + 511) * 0.92,
    // 地平のすぐ下と、画面の下の端は空けておく
    y: 16 + scatter(i + 521) * 66,
    width: scatter(i + 531) < 0.3 ? 3 : 2,
    street,
    // 窓の灯は20~45秒で、ついて消える。街灯は4~6秒で、明るさが揺れる
    seconds: street ? 4 + scatter(i + 541) * 2 : 20 + scatter(i + 541) * 25,
    // 灯ごとにずらして、そろって点いたり消えたりしないようにする
    delay: scatter(i + 551) * -45,
  };
});

// 暁の丘の、地平の下のまだ眠っている街。窓の灯がぽつぽつとついては消える。
// 灯は本文に重ねない。PCは左右の余白、スマホは画面の下の帯いっぱい。
// 飾りなので、読み上げには出さない
export function TownLights() {
  return (
    <div className="town" aria-hidden="true">
      {LIGHTS.map((light, i) => (
        <span
          key={i}
          className={light.street ? "street-light" : "window-light"}
          style={{
            [light.side]: `calc(var(--gutter) * ${light.x})`,
            top: `${light.y}%`,
            width: light.width,
            animationDuration: `${light.seconds.toFixed(1)}s`,
            animationDelay: `${light.delay.toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
