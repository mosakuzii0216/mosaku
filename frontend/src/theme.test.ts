import { describe, it, expect, beforeEach } from "vitest";
import { applyTheme, readTheme } from "./theme";

describe("readTheme", () => {
  beforeEach(() => localStorage.clear());

  it("保存が無ければmoriを返す", () => {
    expect(readTheme()).toBe("mori");
  });

  it("壊れた値が入っていてもmoriに落とす", () => {
    localStorage.setItem("mosaku-theme", "森");
    expect(readTheme()).toBe("mori");
  });

  it("前に選べたダークやOSに従うが残っていたら、霧の森に戻す", () => {
    localStorage.setItem("mosaku-theme", "dark");
    expect(readTheme()).toBe("mori");

    localStorage.setItem("mosaku-theme", "system");
    expect(readTheme()).toBe("mori");
  });

  it("前の名前のlightが残っていたら、昼の縁側として読む", () => {
    localStorage.setItem("mosaku-theme", "light");
    expect(readTheme()).toBe("hiru");
  });

  it("暁の丘を選んでいたら、暁の丘で開く", () => {
    localStorage.setItem("mosaku-theme", "asa");
    expect(readTheme()).toBe("asa");
  });

  it("岬の灯台を選んでいたら、岬の灯台で開く", () => {
    localStorage.setItem("mosaku-theme", "misaki");
    expect(readTheme()).toBe("misaki");
  });
});

describe("applyTheme", () => {
  it("ブラウザの上の帯の色を、テーマの地の色にする", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#141720">';
    const color = () =>
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content");

    applyTheme("hiru");
    expect(color()).toBe("#faf6ee");

    applyTheme("mori");
    expect(color()).toBe("#1b322c");

    applyTheme("asa");
    expect(color()).toBe("#1b1a30");

    applyTheme("misaki");
    expect(color()).toBe("#172b47");
  });
});
