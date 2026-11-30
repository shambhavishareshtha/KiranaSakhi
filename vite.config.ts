import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { recordsPlugin } from './server/api.mjs'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), recordsPlugin(loadEnv(mode, process.cwd(), ['GEMINI_', 'KIRANA_AI_']))],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/**', '**/*.sqlite*'] },
    watch: { ignored: ['**/data/**', '**/*.sqlite*'] },
  },
}))
