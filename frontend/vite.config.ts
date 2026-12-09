import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "happy-dom",
    setupFiles: ["./src/test-setup.ts"],
    // vitestはCSSのimportを空にする。?rawで読むときだけ、中身を渡す(テーマのテストで使う)
    css: { include: [/\.css\?raw$/] },
  },
});
