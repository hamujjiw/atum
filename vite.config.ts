import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __MAINTENANCE_LOCK__: JSON.stringify(
      process.env.MAINTENANCE_LOCK === 'on' ||
        (process.env.VERCEL_ENV === 'production' && process.env.MAINTENANCE_LOCK !== 'off'),
    ),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
  },
  optimizeDeps: {
    entries: ['index.html'],
  },
  build:
    mode === 'artifact'
      ? {
          outDir: 'dist-artifact',
          assetsInlineLimit: (file: string) => !/voice-\d+\.bin$/.test(file),
          cssCodeSplit: false,
          rolldownOptions: { output: { codeSplitting: false } },
        }
      : undefined,
}))
