import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['brasao-192.png'],
      manifest: {
        name: 'Lokas MC · Plataforma Integrada',
        short_name: 'Lokas MC',
        lang: 'pt-BR',
        description: 'Painel, comando, agenda, financeiro e benefícios.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#151514',
        background_color: '#f5f4f0',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,webmanifest}'] },
    }),
  ],
})
