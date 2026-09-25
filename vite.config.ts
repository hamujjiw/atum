import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
  },
  // Mode `artifact`: satu berkas JS dan CSS dengan font tertanam, untuk pratinjau di claude.ai.
  // Digabung jadi satu halaman oleh scripts/build-artifact.mjs.
  build:
    mode === 'artifact'
      ? {
          outDir: 'dist-artifact',
          assetsInlineLimit: () => true,
          cssCodeSplit: false,
          rolldownOptions: { output: { codeSplitting: false } },
        }
      : undefined,
}))
