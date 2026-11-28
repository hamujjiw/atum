import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const E2E_DIR = 'tests/e2e'
// Spec yang mengimpor modul `/src/`, menyentuh server uji port 5198 (fakeSupabase),
// memintas aset/JSON lewat `page.route()`, atau mencocokkan nama berkas aset mentah (`src*=`)
// wajib berjalan di Vite dev server (bukan bundle produksi `vite preview`).
const DEV_ONLY_RE =
  /import\(\s*\/\*\s*@vite-ignore\s*\*\/|['"]\/src\/|\/node_modules\/|localhost:5198|fakeSupabase|page\.route\(|src\*=/
const SPECIAL_PREVIEW = new Set([
  'tests/e2e/paw-course.spec.ts',
  'tests/e2e/furigana-sweep.spec.ts',
  'tests/e2e/reading-fit.spec.ts',
  'tests/e2e/bank-gap.spec.ts',
])

function buildShards() {
  const allSpecs = readdirSync(E2E_DIR)
    .filter((name) => name.endsWith('.spec.ts'))
    .sort()
    .map((name) => path.posix.join(E2E_DIR, name))

  const devSpecs = []
  const previewGeneral = []

  for (const spec of allSpecs) {
    if (SPECIAL_PREVIEW.has(spec)) continue
    const text = readFileSync(spec, 'utf8')
    if (DEV_ONLY_RE.test(text)) devSpecs.push(spec)
    else previewGeneral.push(spec)
  }

  const shards = {
    1: {
      name: 'preview-main + bank-gap',
      preview: true,
      specs: [...previewGeneral, 'tests/e2e/bank-gap.spec.ts'],
      extraArgs: ['--fully-parallel'],
    },
    2: {
      name: 'preview-paw-course 1/2',
      preview: true,
      specs: ['tests/e2e/paw-course.spec.ts'],
      extraArgs: ['--fully-parallel', '--shard=1/2'],
    },
    3: {
      name: 'preview-paw-course 2/2',
      preview: true,
      specs: ['tests/e2e/paw-course.spec.ts'],
      extraArgs: ['--fully-parallel', '--shard=2/2'],
    },
    4: {
      name: 'preview-furigana-sweep',
      preview: true,
      specs: ['tests/e2e/furigana-sweep.spec.ts'],
      extraArgs: ['--fully-parallel'],
      sliced: true,
    },
    5: {
      name: 'preview-reading-fit',
      preview: true,
      specs: ['tests/e2e/reading-fit.spec.ts'],
      extraArgs: ['--fully-parallel'],
      sliced: true,
    },
    6: {
      name: 'dev-server-specs',
      preview: false,
      specs: devSpecs,
      extraArgs: ['--fully-parallel'],
    },
  }

  // Pastikan seluruh file spec di tests/e2e/ masuk tepat ke rencana 6 shard tanpa ada yang tercecer.
  const covered = new Set(Object.values(shards).flatMap((shard) => shard.specs))
  const missing = allSpecs.filter((spec) => !covered.has(spec))
  if (missing.length > 0) {
    throw new Error(`Spec belum masuk shard mana pun: ${missing.join(', ')}`)
  }
  return { allSpecs, shards }
}

const arg = process.argv[2]
const { allSpecs, shards } = buildShards()

if (arg === '--verify') {
  console.log(`Total spec: ${allSpecs.length}`)
  for (const [id, shard] of Object.entries(shards)) {
    console.log(
      `Shard ${id} (${shard.name}, ${shard.preview ? 'preview' : 'dev'}): ${shard.specs.length} file`,
    )
  }
  process.exit(0)
}

const shard = shards[Number(arg)]
if (!shard) {
  console.error('Gunakan: node tools/ci/run-e2e-shard.mjs <1..6|--verify>')
  process.exit(2)
}

const workers = process.env.E2E_WORKERS ?? (shard.sliced ? '2' : '3')
const retries = process.env.E2E_RETRIES ?? '1'
const baseEnv = {
  ...process.env,
  E2E_PREVIEW: shard.preview ? '1' : '0',
  PLAYWRIGHT_HTML_OPEN: 'never',
  PLAYWRIGHT_HTML_REPORT: 'playwright-report',
}

console.log(
  `[e2e-shard ${arg}] ${shard.name} | mode=${shard.preview ? 'preview' : 'dev'} | workers=${workers} | files=${shard.specs.length}`,
)

function runPlaywright(extraArgs, envPatch = {}) {
  const args = [
    'playwright',
    'test',
    '-c',
    'tests/playwright.config.ts',
    ...shard.specs,
    '--project=chromium',
    `--workers=${workers}`,
    `--retries=${retries}`,
    '--trace',
    'off',
    ...shard.extraArgs,
    ...extraArgs,
  ]
  const res = spawnSync('npx', args, { stdio: 'inherit', env: { ...baseEnv, ...envPatch } })
  return res.status ?? 1
}

if (shard.sliced) {
  // Pecah 40 bagian menjadi 4 potongan (0..10, 10..20, 20..30, 30..40) dengan 2 worker
  // agar tiap tes jauh di bawah batas 580 detik pada runner 2 vCPU, lalu gabungkan jadi satu HTML report.
  const ranges = [
    ['0', '10'],
    ['10', '20'],
    ['20', '30'],
    ['30', '40'],
  ]
  let exitCode = 0
  for (let i = 0; i < ranges.length; i++) {
    const [p0, p1] = ranges[i]
    const status = runPlaywright(['--reporter=list,blob'], {
      P0: p0,
      P1: p1,
      PLAYWRIGHT_BLOB_OUTPUT_NAME: `shard${arg}-part${i + 1}.zip`,
    })
    if (status !== 0 && exitCode === 0) exitCode = status
  }
  spawnSync('npx', ['playwright', 'merge-reports', '--reporter=html', 'blob-report'], {
    stdio: 'inherit',
    env: baseEnv,
  })
  process.exit(exitCode)
}

process.exit(runPlaywright(['--reporter=list,html']))
