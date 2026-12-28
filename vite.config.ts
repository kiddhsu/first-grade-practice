import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/first-grade-practice/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "sounds/*.wav", "strokes/*.json", "audio/tw/*.mp3", "fluent/*.webp", "family/*.svg"],
      manifest: {
        name: "小老師就是你😊",
        short_name: "小老師",
        description: "一年級國語、數學與閩南語練習：國字、加減、臺語語詞，手機就能玩",
        theme_color: "#fff4e8",
        background_color: "#fff4e8",
        display: "standalone",
        orientation: "portrait",
        lang: "zh-Hant-TW",
        start_url: "./",
        scope: "./",
        icons: [
          {
            src: "pwa-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
