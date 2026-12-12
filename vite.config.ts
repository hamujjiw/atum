import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

/**
 * Catat graf potongan build produksi ke node_modules/.cache (bukan dist, jadi tidak ikut terbit) untuk
 * scripts/check-first-load.mjs, yang menghitung muatan sebelum render pertama.
 */
function chunkGraph(): Plugin {
  return {
    name: 'atum-chunk-graph',
    apply: 'build',
    generateBundle(options, bundle) {
      const chunks = Object.values(bundle).flatMap((output) =>
        output.type === 'chunk'
          ? [
              {
                file: output.fileName,
                entry: output.isEntry,
                facade: output.facadeModuleId,
                imports: output.imports,
                css: [...(output.viteMetadata?.importedCss ?? [])],
              },
            ]
          : [],
      )
      const dir = fileURLToPath(new URL('./node_modules/.cache/atum', import.meta.url))
      mkdirSync(dir, { recursive: true })
      writeFileSync(`${dir}/chunk-graph.json`, JSON.stringify({ outDir: options.dir, chunks }))
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'artifact' ? [] : [chunkGraph()])],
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
      : {
          rolldownOptions: {
            output: {
              // Bank soal ujian memuat isi lengkap semua Paw; potongannya terpisah supaya hanya dimuat rute ujian
              // dan tes penempatan, bukan bersama aplikasi.
              advancedChunks: {
                // Hanya modul yang cocok, bukan dependensinya (konten bersama tetap di potongan aplikasi).
                includeDependenciesRecursively: false,
                groups: [
                  {
                    name: 'paw-full',
                    test: /src[\\/]domain[\\/]pawCourseFull|content[\\/]paw-(?!0[12])\d\d\.json$/,
                  },
                  { name: 'exam-bank', test: /src[\\/]screens[\\/]lesson[\\/]pawExam/ },
                ],
              },
            },
          },
        },
}))
