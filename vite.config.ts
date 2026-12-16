import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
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

function readGitShortCommit(): string {
  const envCommit = process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA
  if (envCommit) return envCommit.slice(0, 7)
  try {
    return execSync('git rev-parse --short HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return '-'
  }
}

function emitBuildInfo(mode: string): Plugin {
  return {
    name: 'atum-build-info',
    generateBundle() {
      if (mode === 'artifact') return
      const payload = {
        version: pkg.version,
        commit: readGitShortCommit(),
        branch: process.env.WORKERS_CI_BRANCH ?? process.env.GITHUB_REF_NAME ?? 'production',
        builtAt: new Date().toISOString(),
      }
      this.emitFile({
        type: 'asset',
        fileName: 'build-info.json',
        source: `${JSON.stringify(payload, null, 2)}\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const modeEnv =
    mode === 'artifact'
      ? {
          'import.meta.env.VITE_MEMORY_ROUTER': JSON.stringify(
            process.env.VITE_MEMORY_ROUTER ?? '1',
          ),
          'import.meta.env.VITE_DEMO': JSON.stringify(process.env.VITE_DEMO ?? '1'),
          'import.meta.env.VITE_VOICE_URL': JSON.stringify(
            process.env.VITE_VOICE_URL ?? 'voice-{pack}.mp3',
          ),
        }
      : mode === 'preview'
        ? {
            'import.meta.env.VITE_DEMO': JSON.stringify(process.env.VITE_DEMO ?? '1'),
            'import.meta.env.VITE_DEMO_MODE': JSON.stringify(process.env.VITE_DEMO_MODE ?? 'true'),
          }
        : {}

  return {
    plugins: [react(), emitBuildInfo(mode), ...(mode === 'artifact' ? [] : [chunkGraph()])],
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __MAINTENANCE_LOCK__: JSON.stringify(
        process.env.MAINTENANCE_LOCK === 'on' ||
          (process.env.VERCEL_ENV === 'production' && process.env.MAINTENANCE_LOCK !== 'off'),
      ),
      ...modeEnv,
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
                      test: /src[\\/]domain[\\/]pawCourseFull|content[\\/]paw-(?!0[12])\d{2,3}\.json$/,
                    },
                    { name: 'exam-bank', test: /src[\\/]screens[\\/]lesson[\\/]pawExam/ },
                  ],
                },
              },
            },
          },
  }
})
