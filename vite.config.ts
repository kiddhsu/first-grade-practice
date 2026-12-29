import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

/** 建置時間（台灣時間，例如 12.28 21:05），長按首頁標題會浮出，給大人確認目前是哪一版 */
const buildParts = Object.fromEntries(
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(new Date())
    .map((p) => [p.type, p.value]),
)
const buildDate = `${buildParts.month}.${buildParts.day} ${buildParts.hour}:${buildParts.minute}`

export default defineConfig({
  base: "/first-grade-practice/",
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "sounds/*.wav", "strokes/*.json", "audio/tw/*.mp3", "fluent/*.webp", "family/*.svg"],
      workbox: {
        // Google 字型：用過的字存起來，斷網時不會換成系統字型
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-css", expiration: { maxEntries: 10 } },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-files",
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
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
