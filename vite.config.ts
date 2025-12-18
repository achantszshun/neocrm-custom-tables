import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

import AutoImport from "unplugin-auto-import/vite"
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

const pathSrc = resolve(__dirname, "src")

// https://vite.dev/config/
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
  
  // Build configuration
  build: {
    outDir: 'dist',
    rollupOptions: {
      // List ALL your HTML files here
      input: {
        main: resolve(__dirname, 'index.html'),  // Your main dashboard
        'event-ticketing': resolve(__dirname, 'event-ticketing.html'),
        'communication-history': resolve(__dirname, 'communication-history.html'),
        'message-history': resolve(__dirname, 'message-history.html'),
      },
      output: {
        chunkFileNames: 'assets/js/[name].js',
        entryFileNames: 'assets/js/[name].js',
        assetFileNames: 'assets/[ext]/[name].[ext]',
      }
    }
  }
})