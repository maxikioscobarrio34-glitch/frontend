import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",
      injectRegister: false,
      includeAssets: [
        "icon.svg",
        "offline.html",
        "pwa/icon-192.png",
        "pwa/icon-512.png",
        "pwa/maskable-192.png",
        "pwa/maskable-512.png",
        "pwa/apple-touch-icon.png",
      ],
      manifest: {
        id: "/",
        name: "Colector — Maxikiosco Barrio",
        short_name: "Colector",
        description: "Conteo de inventario móvil para Maxikiosco Barrio",
        theme_color: "#0A2F28",
        background_color: "#EEF2F0",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait-primary",
        start_url: "/?source=pwa",
        scope: "/",
        lang: "es-AR",
        dir: "ltr",
        categories: ["business", "productivity"],
        prefer_related_applications: false,
        icons: [
          {
            src: "/pwa/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa/maskable-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/pwa/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
        shortcuts: [
          {
            name: "Iniciar conteo",
            short_name: "Conteo",
            description: "Abrir el módulo de conteo",
            url: "/dashboard/conteo?source=pwa_shortcut",
            icons: [{ src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Historial",
            short_name: "Historial",
            description: "Ver conteos anteriores",
            url: "/dashboard/historial?source=pwa_shortcut",
            icons: [{ src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
        ],
      },
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,svg,png,woff2,webmanifest}"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // IIFE = SW clásico, sin type=module (mejor soporte móvil)
        rollupFormat: "iife",
      },
      // En dev no generar SW (evita choque Node 24 + HMR). Probar con: npm run pwa:preview
      devOptions: {
        enabled: false,
      },
    }),
  ],
})
