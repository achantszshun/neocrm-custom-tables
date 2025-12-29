import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

import AutoImport from "unplugin-auto-import/vite"
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

const pathSrc = resolve(__dirname, "src")

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router'],
      dts: resolve(pathSrc, 'auto-imports.d.ts'),
      resolvers: [ElementPlusResolver()]
    }),
    Components({
      dts: resolve(pathSrc, 'components.d.ts'),
      resolvers: [ElementPlusResolver()]
    }),
  ],
  resolve: {
    alias: {
      "@": pathSrc
    }
  },
  base: "./",
  server: {
    port: 5173, 
    proxy: {
      '/api/neocrm': {
        target: 'https://crm-sandbox.xiaoshouyi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/neocrm/, ''),
        secure: true,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('🔁 Proxying request:', req.method, req.url)
          })
        }
      },
      '/rest/bff': {
        target: 'https://crm-sandbox.xiaoshouyi.com',
        changeOrigin: true,
        secure: true,
        headers: {
          // Preserve original headers
          'Origin': 'https://crm-sandbox.xiaoshouyi.com',
          'Referer': 'https://crm-sandbox.xiaoshouyi.com/bff/neoweb'
        }
      }
    }
  },
  
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),  // Your main dashboard
        'event-ticketing': resolve(__dirname, 'event-ticketing.html'),
        'communication-history': resolve(__dirname, 'communication-history.html'),
        'message-history': resolve(__dirname, 'message-history.html'),
        'tagging': resolve(__dirname, 'tagging.html'),
        'gift-redemption': resolve(__dirname, 'gift-redemption.html'),
        'champion-charm': resolve(__dirname, 'champion-charm.html'),
        'lucky-charm': resolve(__dirname, 'lucky-charm.html'),
      },
      output: {
        chunkFileNames: 'assets/js/[name].js',
        entryFileNames: 'assets/js/[name].js',
        assetFileNames: 'assets/[ext]/[name].[ext]',
      }
    }
  }
})