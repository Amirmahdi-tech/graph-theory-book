import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/graph-theory-book/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png'],
      workbox: {
        // woff2 only: every browser that runs a service worker supports it; KaTeX's .woff/.ttf fallbacks stay out of the precache
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      manifest: {
        name: 'کتاب سه‌بعدی نظریه گراف و کاربردهای آن',
        short_name: 'نظریه گراف ۳بعدی',
        description: 'کتاب تعاملی سه‌بعدی Pop-Up برای آمادگی میان‌ترم نظریه گراف (فصل ۱ و ۲)',
        dir: 'rtl',
        lang: 'fa',
        start_url: '/graph-theory-book/',
        scope: '/graph-theory-book/',
        display: 'standalone',
        background_color: '#F7F2E8',
        theme_color: '#2E4E7E',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
  },
});
