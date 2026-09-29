// vite.config.play.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    build: { rollupOptions: { external: [] } },
    resolve: { alias: { '@': '/src' } }
})
