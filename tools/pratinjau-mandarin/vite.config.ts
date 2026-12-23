import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const di = (jalur: string) => fileURLToPath(new URL(jalur, import.meta.url))

// Halaman berdiri sendiri: komponen atum dipakai apa adanya, tetapi hook yang membaca akun dan konten diganti
// pengganti kecil supaya layanan dan konten Jepang tidak ikut dibundel.
export default defineConfig({
  root: di('.'),
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@\/hooks\/(useMascot|useMemory|useReadingAid)$/,
        replacement: di('./pengganti.ts'),
      },
      { find: '@/services/local/localeService', replacement: di('./pengganti.ts') },
      { find: '@/services/local/contentService', replacement: di('./pengganti.ts') },
      { find: '@', replacement: di('../../src') },
    ],
  },
  server: {
    fs: { allow: [di('../..'), di('../../node_modules'), '/home/user/atum/node_modules'] },
  },
  build: {
    outDir: di('./dist'),
    emptyOutDir: true,
    assetsInlineLimit: 10_000_000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
