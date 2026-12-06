import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins:
    [react(), tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.ico',
        'fonts/*.ttf',
        'pwa/*.png'
      ],

      manifest: {
        name: 'SBAR+',
        short_name: 'SBAR+',
        description: 'Sistema hospitalar de passagem de plantão',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        screenshots: [
          {
            src: './pwa/Login.jpg',
            sizes: '1920x1080',
            type: 'image/jpeg',
            form_factor: 'wide'
          },
          {
            src: './pwa/LoginMobile.jpg',
            sizes: '402x874',
            type: 'image/jpeg'
          }
        ],
        icons: [
          {
            src: './pwa/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: './pwa/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webp,gif}'],

        runtimeCaching: [
          {
            urlPattern: ({ request }) =>
              request.destination === 'image',

            handler: 'CacheFirst',

            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          },

          {
            urlPattern: ({ request }) =>
              request.destination === 'script' ||
              request.destination === 'style',

            handler: 'StaleWhileRevalidate',

            options: {
              cacheName: 'static-resources'
            }
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),

            handler: 'NetworkOnly'
          }
        ]
      }
    })
    ],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
