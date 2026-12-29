import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "happy-dom",
    // ブランドの字(Google Fonts)を、テストのたびに読みに行かない
    environmentOptions: {
      happyDOM: {
        settings: {
          disableCSSFileLoading: true,
          handleDisabledFileLoadingAsSuccess: true,
        },
      },
    },
    setupFiles: ["./src/test-setup.ts"],
    // vitestはCSSのimportを空にする。?rawで読むときだけ、中身を渡す(テーマのテストで使う)
    css: { include: [/\.css\?raw$/] },
  },
});
