import { describe, it, expect, vi, afterEach } from "vitest";
import type { EditorView } from "@tiptap/pm/view";
import { keepAtEye } from "./keepAtEye";

// 書いている所(カーソル)の下の端が、画面の上からbottomのところにあるエディタのふり
const caretAt = (bottom: number) =>
  ({
    state: { selection: { head: 1 } },
    coordsAtPos: () => ({ left: 0, right: 0, top: bottom - 20, bottom }),
  }) as unknown as EditorView;

// 見えている画面の高さを決める。スマホでキーボードが出ていれば、その上の高さだけ
const screenHeight = (height: number) =>
  vi.stubGlobal("visualViewport", { height });

// 画面を送るふり。本当には送らずに、送ろうとした量を覚えておく
const fakeScroll = () =>
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});

describe("書いている行を、目の高さに保つ", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("目の高さ(画面の上から3分の2)より上で書いているあいだは、画面を送らない", () => {
    screenHeight(900);
    const scrollBy = fakeScroll();

    expect(keepAtEye(caretAt(590))).toBe(false);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("目の高さより下へ沈んだら、沈んだ分だけ画面を送る", () => {
    screenHeight(900);
    const scrollBy = fakeScroll();

    expect(keepAtEye(caretAt(700))).toBe(true);
    // 目の高さは 900 × 2/3 = 600。そこから100沈んでいる
    expect(scrollBy).toHaveBeenCalledWith(0, 100);
  });

  it("スマホでキーボードが出ているときは、その上に見えている高さで測る", () => {
    // キーボードの上に見えているのは450だけ。目の高さは 450 × 2/3 = 300
    screenHeight(450);
    const scrollBy = fakeScroll();

    expect(keepAtEye(caretAt(400))).toBe(true);
    expect(scrollBy).toHaveBeenCalledWith(0, 100);
  });
});
