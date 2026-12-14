import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { brand } from '../../packages/core/src/brand.ts';
import { ocrLanguage } from './scripts/ocr-language.ts';
import { cspMeta, staticHeaders } from './scripts/static-headers.ts';

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely, the app often: separate chunks stay cached across releases.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie-es|@remix-run)[\\/]/,
            },
            { name: 'data', test: /node_modules[\\/](dexie|dexie-react-hooks|zod)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    staticHeaders(new URL('public/_headers', import.meta.url)),
    cspMeta(new URL('public/_headers', import.meta.url)),
    ocrLanguage(),
    // The name in the page head comes from the one place for the brand (ADR-0112).
    {
      name: 'brand-name',
      transformIndexHtml: (html) => html.replaceAll('%BRAND_NAME%', brand.name),
    },
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      // The home-screen icons (the band in 3D, ADR-0112) are fetched by the system when the app is
      // added; the app itself only shows icon.svg, which is precached with the other SVGs.
      includeManifestIcons: false,
      workbox: {
        // Precache fonts, the barcode reader (wasm) and the PDF reader (mjs worker) too, so the app
        // works offline.
        // Skip unused font subsets, the runtime-cached OCR engine and unused optional jsPDF chunks (TD-15).
        globPatterns: ['**/*.{js,mjs,css,html,svg,woff2,webmanifest,wasm}'],
        globIgnores: [
          '**/*vietnamese*',
          '**/tesseract-core*',
          '**/html2canvas*',
          '**/purify.es*',
          '**/index.es*',
        ],
        // /.well-known/security.txt is a real file (RFC 9116): never answer it with index.html.
        navigateFallbackDenylist: [/^\/\.well-known\//],
        // The photo reader (about 4 MB) is cached on first use, not at install (ADR-0028).
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/tesseract-core'),
            handler: 'CacheFirst',
            options: { cacheName: 'ocr-engine', expiration: { maxEntries: 2 } },
          },
          // The product catalog (ADR-0045): kept after the first receipt, refreshed in the background.
          {
            urlPattern: ({ url }) => url.pathname.includes('/catalog/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'catalog', expiration: { maxEntries: 12 } },
          },
        ],
      },
      manifest: {
        name: brand.name,
        short_name: brand.name,
        description: 'Wissen, was im Kühlschrank ist, und nichts mehr wegwerfen.',
        lang: 'de-CH',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: '#f4f6f9',
        // The splash screen shows the mark, which lives only on black (docs/marke.md).
        background_color: '#000000',
        // PNGs from scripts/icons.ts: Android needs 192 and 512 px to offer «install».
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        // Long press on the icon (Android) or right click in the dock or taskbar (computer). Only
        // pages, never the camera itself: it starts after a tap (ADR-0094).
        shortcuts: [
          { name: 'Auf die Einkaufsliste', short_name: 'Einkauf', url: '/shopping' },
          { name: 'Quittung erfassen', short_name: 'Quittung', url: '/add/receipt' },
          { name: 'Etwas erfassen', short_name: 'Erfassen', url: '/add' },
          { name: 'Kühlschrank-Check', short_name: 'Check', url: '/check' },
        ],
        // «Teilen» → the app on Android: shared text lands in the shopping list field (ADR-0094).
        share_target: {
          action: '/shopping',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
      },
    }),
  ],
});
