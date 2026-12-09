import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "deployment-verification-file",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "673bb345f12d97f5bbedbdb1b72dbce1.txt",
          source: "52a42b55b4ec9d513a2f26badbf9fc2e80cd8b30",
        });
      },
    },
  ],
  build: {
    target: "es2022",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1100,
  },
});
