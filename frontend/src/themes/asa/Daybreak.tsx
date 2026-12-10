import { DawnSky } from "./DawnSky";
import { TownLights } from "./TownLights";

// 暁の丘の夜明け。明けていく空と、灯がともる街
export function Daybreak() {
  return (
    <>
      <DawnSky />
      <TownLights />
    </>
  );
}
