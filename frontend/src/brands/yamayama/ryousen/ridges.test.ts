import { describe, it, expect } from "vitest";
import { heightsOf } from "../lines";
import { ridges, VIEWS } from "./ridges";

// それぞれの線が、いちばん低い所から、どれだけ盛り上がっているか
const peaks = (screen: "pc" | "phone", text: string) => {
  const heights = heightsOf(text);
  return ridges(VIEWS[screen], heights, heights.length + 8).map(({ d }) => {
    const ys = [...d.matchAll(/L-?[\d.]+ (-?[\d.]+)/g)].map(([, y]) => +y);
    return Math.max(...ys) - Math.min(...ys);
  });
};

describe.each(["pc", "phone"] as const)("稜線(%s)", (screen) => {
  it("白紙では、どの線も平ら", () => {
    expect(peaks(screen, "").every((peak) => peak === 0)).toBe(true);
  });

  it("書き始めは、いちばん手前の線だけが山になる", () => {
    const all = peaks(screen, "山".repeat(20));

    expect(all.pop()).toBeGreaterThan(1);
    expect(all.every((peak) => peak === 0)).toBe(true);
  });

  it("400字で、いちばん奥の線まで山になる。もっと長くても変わらない", () => {
    for (const letters of [400, 1200]) {
      const all = peaks(screen, "山".repeat(letters));
      expect(all.every((peak) => peak > 1)).toBe(true);
    }
  });

  it("漢字が続くと高く、ひらがなが続くと低い", () => {
    const high = peaks(screen, "山".repeat(40)).pop();
    const low = peaks(screen, "や".repeat(40)).pop();

    expect(high).toBeGreaterThan(low! * 1.5);
  });
});
