import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { watch: { ignored: ['**/artifacts/**', '**/android/**', '**/ios/**', '**/.openai/**'] } },
  build: {
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'] } },
    },
  },
})
