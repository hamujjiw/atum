import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { isAbsolute, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { collectContentBuckets, type EnDictBucketName } from './scripts/i18n/strings.mjs'
import { pageDescriptions, pageTitles } from './src/strings/pageMeta.ts'
import {
  classifyVoiceClip,
  VOICE_BUCKET_SET,
  VOICE_BUCKETS,
  type VoiceBucket,
} from './scripts/voice/buckets.mjs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

const EN_DICT_PREFIX = 'virtual:atum-en-dict/'
const EN_DICT_RESOLVED_PREFIX = `\0${EN_DICT_PREFIX}`
const EN_DICT_BUCKETS = new Set<EnDictBucketName>([
  'core',
  'units',
  'exams',
  'tickets',
  'chats',
  'letters',
  'stories',
  'latsol-n5',
  'latsol-n4',
  'latsol-n3',
  'latsol-n2',
  'kotoba-n3',
])

/**
 * Memecah content/i18n/en.json menjadi modul virtual per ember fitur saat build/dev tanpa menggandakan JSON.
 * Ember selain `core` tidak mengulang kunci yang sudah ada di `core`.
 */
function enDictSplit(): Plugin {
  const contentRoot = fileURLToPath(new URL('./content', import.meta.url))
  const enPath = join(contentRoot, 'i18n', 'en.json')
  let cache: {
    en: Record<string, string>
    buckets: Record<EnDictBucketName, Set<string>>
  } | null = null

  const getData = () => {
    if (!cache) {
      cache = {
        en: JSON.parse(readFileSync(enPath, 'utf8')) as Record<string, string>,
        buckets: collectContentBuckets(contentRoot),
      }
    }
    return cache
  }

  return {
    name: 'atum-en-dict-split',
    buildStart() {
      cache = null
      if (typeof this.addWatchFile === 'function') this.addWatchFile(enPath)
    },
    handleHotUpdate({ file, modules, server }) {
      const rel = relative(contentRoot, file)
      if (rel.startsWith('..') || isAbsolute(rel)) return
      cache = null
      const affected = []
      for (const name of EN_DICT_BUCKETS) {
        const mod = server.moduleGraph.getModuleById(`${EN_DICT_RESOLVED_PREFIX}${name}`)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          affected.push(mod)
        }
      }
      return affected.length ? [...modules, ...affected] : undefined
    },
    resolveId(id) {
      if (!id.startsWith(EN_DICT_PREFIX)) return null
      const name = id.slice(EN_DICT_PREFIX.length) as EnDictBucketName
      return EN_DICT_BUCKETS.has(name) ? `${EN_DICT_RESOLVED_PREFIX}${name}` : null
    },
    load(id) {
      if (!id.startsWith(EN_DICT_RESOLVED_PREFIX)) return null
      const name = id.slice(EN_DICT_RESOLVED_PREFIX.length) as EnDictBucketName
      if (!EN_DICT_BUCKETS.has(name)) return null
      const { en, buckets } = getData()
      const keys = [...buckets[name]]
        .filter((key) => (name === 'core' || !buckets.core.has(key)) && Object.hasOwn(en, key))
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
      const obj = Object.create(null) as Record<string, string>
      for (const key of keys) obj[key] = en[key]
      const serialized = JSON.stringify(JSON.stringify(obj))
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
      return `export default JSON.parse(${serialized})`
    },
  }
}

const STORY_TITLES_ID = 'virtual:atum-story-titles'
const STORY_TITLES_RESOLVED_ID = `\0${STORY_TITLES_ID}`

/**
 * Judul cerita per unit, diambil dari content/stories.json saat build. Lembar Aktivitas dan unit hanya butuh ini,
 * jadi isi ceritanya (85 KB gzip) tidak ikut muatan sebelum render pertama.
 */
function storyTitles(): Plugin {
  const path = fileURLToPath(new URL('./content/stories.json', import.meta.url))
  return {
    name: 'atum-story-titles',
    resolveId: (id) => (id === STORY_TITLES_ID ? STORY_TITLES_RESOLVED_ID : null),
    load(id) {
      if (id !== STORY_TITLES_RESOLVED_ID) return null
      this.addWatchFile(path)
      const { stories } = JSON.parse(readFileSync(path, 'utf8')) as {
        stories: { unit: string; title: string }[]
      }
      return `export default ${JSON.stringify(
        Object.fromEntries(stories.map((story) => [story.unit, story.title])),
      )}`
    },
  }
}

const VOICE_INDEX_PREFIX = 'virtual:atum-voice-index/'
const VOICE_INDEX_RESOLVED_PREFIX = `\0${VOICE_INDEX_PREFIX}`
const VOICE_LOADER_ID = 'virtual:atum-voice-loader'
const VOICE_LOADER_RESOLVED_ID = `\0${VOICE_LOADER_ID}`

/**
 * Memecah src/assets/voice/index.json menjadi modul virtual per ember rute saat build/dev tanpa menggandakan JSON
 * dan tanpa menyertakan daftar `paused`. Setiap ember hanya membundel URL paket `voice-*.bin` miliknya sendiri.
 */
function voiceIndexSplit(mode: string): Plugin {
  const voiceDir = fileURLToPath(new URL('./src/assets/voice', import.meta.url))
  const indexPath = join(voiceDir, 'index.json')
  let isServe = false
  let base = '/'
  let cache: {
    speaker: string
    buckets: Map<VoiceBucket, Record<string, [number, number, number]>>
    packIds: Map<VoiceBucket, number[]>
  } | null = null

  const getData = () => {
    if (cache) return cache
    const buckets = new Map<VoiceBucket, Record<string, [number, number, number]>>()
    const packSets = new Map<VoiceBucket, Set<number>>()
    for (const name of VOICE_BUCKETS) {
      buckets.set(name, Object.create(null) as Record<string, [number, number, number]>)
      packSets.set(name, new Set())
    }
    let speaker = ''
    if (existsSync(indexPath)) {
      const parsed = JSON.parse(readFileSync(indexPath, 'utf8')) as {
        speaker?: string
        clips?: Record<string, [number, number, number]>
      }
      speaker = parsed.speaker ?? ''
      const clips = parsed.clips ?? {}
      const keys = Object.keys(clips).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
      for (const key of keys) {
        const range = clips[key]
        if (!range) continue
        const bucket = classifyVoiceClip(key, range[0])
        const target = buckets.get(bucket)
        if (target) target[key] = range
        packSets.get(bucket)?.add(range[0])
      }
    }
    const packIds = new Map<VoiceBucket, number[]>()
    for (const [name, set] of packSets) {
      packIds.set(
        name,
        [...set]
          .filter((id) => existsSync(join(voiceDir, `voice-${id}.bin`)))
          .sort((a, b) => a - b),
      )
    }
    cache = { speaker, buckets, packIds }
    return cache
  }

  return {
    name: 'atum-voice-index-split',
    configResolved(config) {
      isServe = config.command === 'serve'
      base = config.base.endsWith('/') ? config.base : `${config.base}/`
    },
    buildStart() {
      cache = null
      if (typeof this.addWatchFile === 'function' && existsSync(indexPath)) {
        this.addWatchFile(indexPath)
      }
    },
    handleHotUpdate({ file, modules, server }) {
      const rel = relative(voiceDir, file)
      if (rel.startsWith('..') || isAbsolute(rel)) return
      cache = null
      const affected = []
      for (const name of VOICE_BUCKETS) {
        const mod = server.moduleGraph.getModuleById(`${VOICE_INDEX_RESOLVED_PREFIX}${name}`)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          affected.push(mod)
        }
      }
      return affected.length ? [...modules, ...affected] : undefined
    },
    resolveId(id) {
      if (id === VOICE_LOADER_ID) return VOICE_LOADER_RESOLVED_ID
      if (!id.startsWith(VOICE_INDEX_PREFIX)) return null
      const name = id.slice(VOICE_INDEX_PREFIX.length) as VoiceBucket
      return VOICE_BUCKET_SET.has(name) ? `${VOICE_INDEX_RESOLVED_PREFIX}${name}` : null
    },
    load(id) {
      if (id === VOICE_LOADER_RESOLVED_ID) {
        if (!isServe && mode !== 'artifact') {
          // Muat potongan voice-index-*.js lewat `import(/* @vite-ignore */ url)` agar Vite tidak membungkusnya
          // dengan `__vitePreload` yang memicu `vite:preloadError` global dan memuat ulang halaman di tengah ujian.
          const entries = VOICE_BUCKETS.map((name) => {
            const refId = this.emitFile({
              type: 'chunk',
              id: `${VOICE_INDEX_PREFIX}${name}`,
              preserveSignature: 'strict',
            })
            return `  ${JSON.stringify(name)}: import.meta.ROLLUP_FILE_URL_${refId},`
          }).join('\n')
          return [
            `export const VOICE_BUCKET_URLS = {\n${entries}\n}`,
            'export function loadVoiceBucket(bucket) {',
            '  return import(/* @vite-ignore */ VOICE_BUCKET_URLS[bucket])',
            '}',
          ].join('\n')
        }
        const cases = VOICE_BUCKETS.map(
          (name) =>
            `    case ${JSON.stringify(name)}: return import(${JSON.stringify(`${VOICE_INDEX_PREFIX}${name}`)})`,
        ).join('\n')
        return [
          'export const VOICE_BUCKET_URLS = null',
          'export function loadVoiceBucket(bucket) {',
          '  switch (bucket) {',
          cases,
          '  }',
          '}',
        ].join('\n')
      }
      if (!id.startsWith(VOICE_INDEX_RESOLVED_PREFIX)) return null
      const name = id.slice(VOICE_INDEX_RESOLVED_PREFIX.length) as VoiceBucket
      if (!VOICE_BUCKET_SET.has(name)) return null
      const { speaker, buckets, packIds } = getData()
      const ids = packIds.get(name) ?? []
      let urlCode: string
      if (mode === 'artifact') {
        urlCode = 'export const urls = {}\n'
      } else if (isServe) {
        const map: Record<string, string> = {}
        for (const pack of ids) map[String(pack)] = `${base}src/assets/voice/voice-${pack}.bin`
        urlCode = `export const urls = ${JSON.stringify(map)}\n`
      } else {
        const imports = ids
          .map(
            (pack) =>
              `import u${pack} from ${JSON.stringify(`${join(voiceDir, `voice-${pack}.bin`).replace(/\\/g, '/')}?url`)}`,
          )
          .join('\n')
        const entries = ids.map((pack) => `${pack}:u${pack}`).join(',')
        urlCode = `${imports}\nexport const urls = {${entries}}\n`
      }
      const serialized = JSON.stringify(JSON.stringify(buckets.get(name) ?? {}))
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
      return `export const speaker = ${JSON.stringify(speaker)}\n${urlCode}export const clips = JSON.parse(${serialized})\n`
    },
    generateBundle(_options, bundle) {
      if (isServe || mode === 'artifact' || mode === 'mobile') return
      const packFiles = new Map<number, string>()
      for (const fileName of Object.keys(bundle)) {
        const match = /^assets\/voice-(\d+)-[^/]+\.bin$/.exec(fileName)
        if (match) packFiles.set(Number(match[1]), `/${fileName}`)
      }
      if (packFiles.size === 0) return
      const { speaker, buckets, packIds } = getData()
      const manifestBuckets: Record<string, string> = {}
      for (const name of VOICE_BUCKETS) {
        const urls: Record<string, string> = {}
        for (const pack of packIds.get(name) ?? []) {
          const url = packFiles.get(pack)
          if (url) urls[String(pack)] = url
        }
        const payload = JSON.stringify({
          speaker,
          clips: buckets.get(name) ?? {},
          urls,
        })
        const digest = createHash('sha256').update(payload, 'utf8').digest('hex').slice(0, 8)
        const fileName = `assets/voice-index-${name}-${digest}.json`
        this.emitFile({ type: 'asset', fileName, source: payload })
        manifestBuckets[name] = `/${fileName}`
      }
      this.emitFile({
        type: 'asset',
        fileName: 'voice-manifest.json',
        source: `${JSON.stringify({ version: 1, buckets: manifestBuckets }, null, 2)}\n`,
      })
    },
  }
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
                // Potongan voice-index-* dipancarkan lewat emitFile agar dimuat malas tanpa __vitePreload;
                // bukan skrip masuk di index.html dan tidak ikut precache awal SW maupun anggaran muat pertama.
                entry:
                  output.isEntry &&
                  !(output.facadeModuleId ?? '').startsWith(VOICE_INDEX_RESOLVED_PREFIX),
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
 * Alamat dan kunci publik Supabase untuk Worker, yang memeriksa hak unduh PDF buku (pdfGuard.mjs). Isinya sama dengan
 * yang sudah ada di berkas aplikasi, jadi bukan rahasia.
 */
function accountServerInfo(mode: string): Plugin {
  return {
    name: 'atum-account-server',
    apply: 'build',
    generateBundle() {
      const env = loadEnv(mode, process.cwd(), 'VITE_SUPABASE')
      const url = env.VITE_SUPABASE_URL
      const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
      if (url && key)
        this.emitFile({
          type: 'asset',
          fileName: 'akses.json',
          source: `${JSON.stringify({ url: url.replace(/\/+$/, ''), key })}\n`,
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
          /virtual:atum-en-dict\/core$/.test(chunk.facade ?? '') ||
          /src[\\/]screens[\\/]about[\\/]About\.tsx$/.test(chunk.facade ?? '') ||
          /src[\\/]screens[\\/]wardrobe[\\/]Wardrobe\.tsx$/.test(chunk.facade ?? '') ||
          /src[\\/]screens[\\/]event[\\/]EventPage\.tsx$/.test(chunk.facade ?? '') ||
          /src[\\/]components[\\/]app[\\/]EventBannerInner\.tsx$/.test(chunk.facade ?? ''),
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

function buildMobileCsp(html: string): string {
  const hashes: string[] = []
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    const body = match[1] ?? ''
    if (!body.trim()) continue
    const digest = createHash('sha256').update(body, 'utf8').digest('base64')
    hashes.push(`'sha256-${digest}'`)
  }
  const scriptSrc = ["'self'", ...hashes].join(' ')
  return (
    "default-src 'self' capacitor: https://localhost; " +
    `script-src ${scriptSrc}; ` +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: blob: https://atum.pet; " +
    "font-src 'self' data:; " +
    "media-src 'self' blob: https://atum.pet; " +
    "connect-src 'self' https://atum.pet https://*.supabase.co wss://*.supabase.co https://accounts.google.com; " +
    "object-src 'none'; base-uri 'self'; form-action 'self'"
  )
}

function syncIosGoogleUrlScheme(mode: string) {
  const iosAppDir = join(process.cwd(), 'ios/App/App')
  if (!existsSync(iosAppDir)) return
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const rawClientId = (
    process.env.VITE_GOOGLE_IOS_CLIENT_ID ??
    env.VITE_GOOGLE_IOS_CLIENT_ID ??
    ''
  ).trim()
  const localConfigPath = join(iosAppDir, 'GoogleSignIn.local.xcconfig')
  if (!rawClientId) {
    rmSync(localConfigPath, { force: true })
    return
  }
  const reversed = rawClientId.startsWith('com.googleusercontent.apps.')
    ? rawClientId
    : rawClientId.split('.').reverse().join('.')
  writeFileSync(
    localConfigPath,
    `// Dihasilkan otomatis dari VITE_GOOGLE_IOS_CLIENT_ID saat build mobile.\nGOOGLE_REVERSED_CLIENT_ID = ${reversed}\n`,
  )
}

/**
 * Penyesuaian khusus build mobile (`vite build --mode mobile` ke `dist-mobile/`):
 * 1. Sisipkan `<meta http-equiv="Content-Security-Policy">` dengan hash sha256 yang dihitung langsung dari skrip inline.
 * 2. Buang paket suara `voice-*.bin` (~350 MB) dari bundel sambil menjaga nama berhash sama dengan atum.pet.
 * 3. Hapus `sw.js`, `_headers`, `buku/` (PDF), dan `email/` dari `dist-mobile/` agar ukuran app tetap ramping.
 * 4. Sinkronkan `GOOGLE_REVERSED_CLIENT_ID` ke `ios/App/App/GoogleSignIn.local.xcconfig` dari `VITE_GOOGLE_IOS_CLIENT_ID`.
 */
function mobileBundle(mode: string): Plugin {
  let outDir = 'dist-mobile'
  return {
    name: 'atum-mobile-bundle',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    transformIndexHtml(html) {
      if (mode !== 'mobile') return html
      const csp = buildMobileCsp(html)
      return html
        .replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
        )
        .replace(', viewport-fit=cover', '')
    },
    generateBundle(_options, bundle) {
      if (mode !== 'mobile') return
      for (const fileName of Object.keys(bundle)) {
        if (/^assets\/voice-\d+-[^/]+\.bin$/.test(fileName)) {
          delete bundle[fileName]
        }
      }
    },
    closeBundle() {
      if (mode !== 'mobile') return
      for (const rel of ['sw.js', '_headers', 'buku', 'buku-jft', 'email']) {
        rmSync(join(outDir, rel), { recursive: true, force: true })
      }
      syncIosGoogleUrlScheme(mode)
    },
  }
}

const SITE = 'https://atum.pet'
/** Belum ditawarkan ke mesin pencari: paketnya belum dijual. */
const NOT_IN_SITEMAP = new Set(['/beli', '/tentang/syarat'])

/**
 * Satu HTML per halaman publik dengan judul, deskripsi, dan alamat kanoniknya sendiri, plus sitemap.xml. Perayap dan
 * pratinjau tautan membaca HTML mentah, jadi judul yang dipasang React saja tidak cukup. Isinya selain itu sama persis
 * dengan index.html, jadi aplikasi berjalan seperti biasa.
 */
function publicPages(): Plugin {
  let outDir = 'dist'
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return {
    name: 'atum-public-pages',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const indexPath = join(outDir, 'index.html')
      if (!existsSync(indexPath)) return
      const html = readFileSync(indexPath, 'utf8')
      for (const [path, title] of Object.entries(pageTitles)) {
        const description = pageDescriptions[path]
        if (!description) throw new Error(`Deskripsi ${path} belum ada di src/strings/pageMeta.ts`)
        let page = html
        const swap = (pattern: RegExp, value: string) => {
          if (!pattern.test(page)) throw new Error(`Tag ${pattern} tidak ada di index.html`)
          page = page.replace(pattern, (_all, before: string, after: string) =>
            [before, escape(value), after].join(''),
          )
        }
        swap(/(<html lang=")en(")/, 'id')
        swap(/(<title>)[^<]*(<\/title>)/, title.id)
        swap(/(<meta\s+name="description"\s+content=")[^"]*(")/, description)
        swap(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, title.id)
        swap(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, description)
        swap(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `${SITE}${path}`)
        swap(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `${SITE}${path}`)
        const file = join(outDir, `${path.slice(1)}.html`)
        mkdirSync(join(file, '..'), { recursive: true })
        writeFileSync(file, page)
      }
      const urls = ['/', ...Object.keys(pageTitles).filter((path) => !NOT_IN_SITEMAP.has(path))]
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls.map((path) => `  <url><loc>${SITE}${path}</loc></url>`),
          '</urlset>',
          '',
        ].join('\n'),
      )
    },
  }
}

export default defineConfig(({ mode }) => {
  const isMobile = mode === 'mobile'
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
        : isMobile
          ? {
              'import.meta.env.VITE_VOICE_ORIGIN': JSON.stringify(
                process.env.VITE_VOICE_ORIGIN ?? 'https://atum.pet',
              ),
              'import.meta.env.VITE_ASSET_ORIGIN': JSON.stringify(
                process.env.VITE_ASSET_ORIGIN ?? 'https://atum.pet',
              ),
              'import.meta.env.VITE_PUBLIC_ORIGIN': JSON.stringify(
                process.env.VITE_PUBLIC_ORIGIN ?? 'https://atum.pet',
              ),
            }
          : {}

  return {
    plugins: [
      react(),
      enDictSplit(),
      storyTitles(),
      voiceIndexSplit(mode),
      emitBuildInfo(mode),
      ...(mode === 'artifact' || isMobile
        ? []
        : [chunkGraph(), swPrecache(), publicPages(), accountServerInfo(mode)]),
      ...(isMobile ? [mobileBundle(mode)] : []),
    ],
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      // Hanya tanggalnya (WIB), supaya build ulang di hari yang sama menghasilkan berkas yang sama.
      __APP_BUILT_AT__: JSON.stringify(
        `${new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10)}T00:00:00+07:00`,
      ),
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
            ...(isMobile ? { outDir: 'dist-mobile' } : {}),
            rolldownOptions: {
              output: {
                // Beri awalan `en-dict-` dan `voice-index-` agar potongan kamus EN dan indeks suara mudah dikenali
                // dan `en-dict-core` tetap cocok dengan pola precache `en-*.js`.
                chunkFileNames: (chunk) => {
                  const enMatch = /virtual:atum-en-dict\/([^/]+)$/.exec(chunk.facadeModuleId ?? '')
                  if (enMatch) return `assets/en-dict-${enMatch[1]}-[hash].js`
                  const voiceMatch = /virtual:atum-voice-index\/([^/]+)$/.exec(
                    chunk.facadeModuleId ?? '',
                  )
                  if (voiceMatch) return `assets/voice-index-${voiceMatch[1]}-[hash].js`
                  return 'assets/[name]-[hash].js'
                },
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
