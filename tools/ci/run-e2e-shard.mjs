import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const E2E_DIR = 'tests/e2e'
const DEV_IMPORT_RE = /import\(\s*\/\*\s*@vite-ignore\s*\*\/|['"]\/src\/|\/node_modules\//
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
    if (DEV_IMPORT_RE.test(text)) devSpecs.push(spec)
    else previewGeneral.push(spec)
  }

  const split = Math.ceil(previewGeneral.length / 2)
  const previewHalf1 = previewGeneral.slice(0, split)
  const previewHalf2 = previewGeneral.slice(split)

  const shards = {
    1: {
      name: 'preview-main-1 + bank-gap',
      preview: true,
      specs: [...previewHalf1, 'tests/e2e/bank-gap.spec.ts'],
      extraArgs: ['--fully-parallel'],
    },
    2: {
      name: 'preview-main-2',
      preview: true,
      specs: previewHalf2,
      extraArgs: ['--fully-parallel'],
    },
    3: {
      name: 'preview-paw-course 1/2',
      preview: true,
      specs: ['tests/e2e/paw-course.spec.ts'],
      extraArgs: ['--fully-parallel', '--shard=1/2'],
    },
    4: {
      name: 'preview-paw-course 2/2',
      preview: true,
      specs: ['tests/e2e/paw-course.spec.ts'],
      extraArgs: ['--fully-parallel', '--shard=2/2'],
    },
    5: {
      name: 'preview-sweeps (furigana-sweep + reading-fit)',
      preview: true,
      specs: ['tests/e2e/furigana-sweep.spec.ts', 'tests/e2e/reading-fit.spec.ts'],
      extraArgs: ['--fully-parallel'],
    },
    6: {
      name: 'dev-src-imports',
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

const workers = process.env.E2E_WORKERS ?? '3'
const retries = process.env.E2E_RETRIES ?? '1'
const baseEnv = {
  ...process.env,
  E2E_PREVIEW: shard.preview ? '1' : '0',
  PLAYWRIGHT_HTML_OPEN: 'never',
  PLAYWRIGHT_HTML_REPORT: 'playwright-report',
}

console.log(
  `[e2e-shard ${arg}] ${shard.name} | mode=${shard.preview ? 'preview' : 'dev'} | files=${shard.specs.length}`,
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

if (Number(arg) === 5) {
  // Pecah 40 bagian menjadi 0..20 dan 20..40 agar tidak mendekati batas 580 detik per tes di furigana-sweep,
  // lalu gabungkan blob report menjadi satu laporan HTML Playwright.
  const s1 = runPlaywright(['--reporter=list,blob'], {
    P0: '0',
    P1: '20',
    PLAYWRIGHT_BLOB_OUTPUT_NAME: 'shard5-part1.zip',
  })
  const s2 = runPlaywright(['--reporter=list,blob'], {
    P0: '20',
    P1: '40',
    PLAYWRIGHT_BLOB_OUTPUT_NAME: 'shard5-part2.zip',
  })
  spawnSync('npx', ['playwright', 'merge-reports', '--reporter=html', 'blob-report'], {
    stdio: 'inherit',
    env: baseEnv,
  })
  process.exit(s1 !== 0 ? s1 : s2)
}

process.exit(runPlaywright(['--reporter=list,html']))
