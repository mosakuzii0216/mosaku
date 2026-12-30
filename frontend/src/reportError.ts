import { API_BASE } from "./apiBase";

// 開いてから送るのは5つまで。同じエラーは1回だけ。続けて起きても、サーバの記録を埋めない
const LIMIT = 5;
const sent = new Set<string>();

// 画面の間違いではないもの。電波が無い、返事が遅い、ブラウザの拡張機能の中で起きた
const NOT_OURS =
  /Failed to fetch|Load failed|NetworkError|AbortError|TimeoutError|-extension:/;

// エラーの文には、日記の中身が入ることがある。引用符の中と、日本語は伏せる
const hide = (text: string) => text.replace(/"[^"]*"|[^\x20-\x7e]+/g, "…");

// 画面で起きたエラーを、サーバのログに残す。誰の画面かは送らない
export function reportError(error: unknown): void {
  if (!(error instanceof Error)) return;
  // 起きた場所(ファイル:行:列)が書いてある行だけを使う
  const places = (error.stack ?? "")
    .split("\n")
    .filter((line) => /:\d+:\d+/.test(line))
    .slice(0, 5)
    .map((line) => line.trim());
  const text = [`${error.name}: ${error.message}`, ...places].join(" ");
  const message = hide(text).slice(0, 1000);
  if (NOT_OURS.test(message) || sent.has(message) || sent.size >= LIMIT) return;
  sent.add(message);
  fetch(`${API_BASE}/client-errors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({ message }),
    keepalive: true,
  }).catch(() => {});
}

// どこでも受け止められなかったエラーも、全部送る
export function watchErrors(): void {
  window.addEventListener("error", (event) => reportError(event.error));
  window.addEventListener("unhandledrejection", (event) =>
    reportError(event.reason),
  );
}
