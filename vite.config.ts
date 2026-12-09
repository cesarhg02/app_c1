import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig, type Plugin } from 'vite';
import { BRAND } from './src/app/brand.ts';
import { startUrl } from './src/app/startTab.ts';

const shortcutIcons = [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }];

// Sustituye %BRAND_NAME%, %BRAND_DESCRIPTION% y %BRAND_SUMMARY% en index.html con el nombre de src/app/brand.ts.
const brandInHtml = (): Plugin => ({
  name: 'brand-in-html',
  transformIndexHtml: (html) => html.replaceAll('%BRAND_NAME%', BRAND.name).replaceAll('%BRAND_DESCRIPTION%', BRAND.description).replaceAll('%BRAND_SUMMARY%', BRAND.summary),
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
        // Identidad estable de la app aunque cambie start_url (relativa: sirve con cualquier dominio).
        id: '.',
        categories: ['education'],
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        theme_color: BRAND.themeColor,
        background_color: BRAND.themeColor,
        // Accesos directos al mantener pulsado el icono (Android). Abren la pestaña con ?tab=.
        shortcuts: [
          { name: 'Practise', url: startUrl('practise'), icons: shortcutIcons },
          { name: 'Review', url: startUrl('review'), icons: shortcutIcons },
        ],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,png,ico,webmanifest,svg}'],
        cleanupOutdatedCaches: true,
        // La 404 y la imagen para compartir no se guardan sin conexión: las direcciones desconocidas
        // caen en index.html (navigateFallback) y og-image.png solo la piden los rastreadores.
        globIgnores: ['404.html', 'og-image.png'],
      },
    }),
  ],
});
