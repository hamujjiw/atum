import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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

/**
 * Sisipkan daftar aset masuk (JS/CSS entry, NormalApp, App, dan font .woff2 terkait) ke dist/sw.js
 * agar muat ulang luring pada kunjungan pertama tidak macet di layar pembuka statis (.boot).
 */
function swPrecache(): Plugin {
  let outDir = 'dist'
  return {
    name: 'atum-sw-precache',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const swPath = `${outDir}/sw.js`
      const htmlPath = `${outDir}/index.html`
      const graphPath = fileURLToPath(
        new URL('./node_modules/.cache/atum/chunk-graph.json', import.meta.url),
      )
      if (!existsSync(swPath) || !existsSync(htmlPath) || !existsSync(graphPath)) return
      const html = readFileSync(htmlPath, 'utf8')
      const graph = JSON.parse(readFileSync(graphPath, 'utf8')) as {
        chunks: {
          file: string
          entry: boolean
          facade: string | null
          imports: string[]
          css: string[]
        }[]
      }
      const byFile = new Map(graph.chunks.map((chunk) => [chunk.file, chunk]))
      const files = new Set<string>()
      const add = (file: string) => {
        const normalized = file.replace(/^\/+/, '')
        if (!normalized || normalized.endsWith('.bin')) return
        files.add(normalized)
      }
      const visit = (file: string) => {
        if (files.has(file) || file.endsWith('.bin')) return
        add(file)
        const chunk = byFile.get(file)
        if (!chunk) return
        for (const css of chunk.css) add(css)
        for (const next of chunk.imports) visit(next)
      }
      const roots = graph.chunks.filter(
        (chunk) =>
          chunk.entry ||
          /src[\\/]app[\\/](?:NormalApp|App)\.tsx$/.test(chunk.facade ?? '') ||
          /content[\\/]i18n[\\/]en\.json(?:\?|$)/.test(chunk.facade ?? ''),
      )
      for (const root of roots) visit(root.file)
      for (const [, href] of html.matchAll(
        /<(?:script[^>]+src|link[^>]+rel="(?:stylesheet|modulepreload)"[^>]+href)="(\/[^"]+)"/g,
      )) {
        add(href!)
      }
      for (const file of [...files]) {
        if (!file.endsWith('.css')) continue
        const cssPath = `${outDir}/${file}`
        if (!existsSync(cssPath)) continue
        const css = readFileSync(cssPath, 'utf8')
        for (const [, font] of css.matchAll(
          /url\(["']?((?:\/assets\/|\.?\/)[^"')]+\.woff2)["']?\)/g,
        )) {
          const resolved = font!.startsWith('/assets/')
            ? font!
            : `assets/${font!.replace(/^\.\//, '')}`
          add(resolved)
        }
      }
      const precache = [...files].sort().map((file) => `/${file}`)
      const sw = readFileSync(swPath, 'utf8')
      const placeholder = 'const PRECACHE = []'
      const cachePlaceholder = "const CACHE = 'atum-v3'"
      if (!sw.includes(placeholder) || !sw.includes(cachePlaceholder)) {
        throw new Error('Placeholder cache/PRECACHE tidak ditemukan di dist/sw.js')
      }
      const buildHash = createHash('sha256')
        .update(JSON.stringify(precache))
        .update('\0')
        .update(html)
        .update('\0')
        .update(sw)
        .digest('hex')
        .slice(0, 8)
      writeFileSync(
        swPath,
        sw
          .replace(cachePlaceholder, `const CACHE = 'atum-v3-${buildHash}'`)
          .replace(placeholder, `const PRECACHE = ${JSON.stringify(precache)}`),
      )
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
    plugins: [
      react(),
      emitBuildInfo(mode),
      ...(mode === 'artifact' ? [] : [chunkGraph(), swPrecache()]),
    ],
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
                codeSplitting: {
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
