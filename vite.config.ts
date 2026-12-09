import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig, type Plugin } from 'vite';
import { BRAND } from './src/app/brand.ts';

// Sustituye %BRAND_NAME% y %BRAND_DESCRIPTION% en index.html con el nombre de src/app/brand.ts.
const brandInHtml = (): Plugin => ({
  name: 'brand-in-html',
  transformIndexHtml: (html) => html.replaceAll('%BRAND_NAME%', BRAND.name).replaceAll('%BRAND_DESCRIPTION%', BRAND.description),
});

export default defineConfig({
  base: './',
  plugins: [
    react(),
    brandInHtml(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: BRAND.name,
        short_name: BRAND.shortName,
        description: BRAND.description,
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
