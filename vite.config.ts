import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest: {
        name: 'C1 English practice',
        short_name: 'C1 practice',
        description: 'Grammar and vocabulary',
        lang: 'en',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        theme_color: '#121418',
        background_color: '#121418',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,png,ico,webmanifest,svg}'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
