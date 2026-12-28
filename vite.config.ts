import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const isGitHubPages =
  process.env.GITHUB_PAGES === 'true' || process.env.npm_lifecycle_event === 'build:pages'

/** Project Pages публикуется по адресу https://eakomlev.github.io/my-money/ */
const base = isGitHubPages ? '/my-money/' : '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'My Money',
        short_name: 'My Money',
        description: 'Учёт ежемесячных расходов и планирование накоплений',
        theme_color: '#1f6f5b',
        background_color: '#f4f0e8',
        display: 'standalone',
        orientation: 'portrait-primary',
        lang: 'ru',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
})
