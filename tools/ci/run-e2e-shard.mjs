import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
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

  // paw-course (262 Paw, 166 aktif + 96 N2 terkunci) butuh ~0,55 menit/Paw (~144 menit total di runner 2 vCPU):
  // dipecah jadi 6 shard (~44 Paw, ~24 menit/shard) agar tetap aman di bawah batas 40 menit.
  // furigana-sweep (5 ukuran x 40 bagian): 4 shard paralel, 10 bagian per job.
  // reading-fit (3 ukuran x 40 bagian): dipecah jadi 2 shard (20 bagian per job) agar aman walau ada retry.
  const PAW_SHARDS = 6
  const SWEEP_RANGES = [
    ['0', '10'],
    ['10', '20'],
    ['20', '30'],
    ['30', '40'],
  ]
  const READING_FIT_GROUPS = [SWEEP_RANGES.slice(0, 2), SWEEP_RANGES.slice(2, 4)]
  const list = [
    {
      name: 'preview-main + bank-gap',
      preview: true,
      specs: [...previewGeneral, 'tests/e2e/bank-gap.spec.ts'],
      extraArgs: ['--fully-parallel'],
    },
    ...Array.from({ length: PAW_SHARDS }, (_, i) => ({
      name: `preview-paw-course ${i + 1}/${PAW_SHARDS}`,
      preview: true,
      specs: ['tests/e2e/paw-course.spec.ts'],
      extraArgs: ['--fully-parallel', `--shard=${i + 1}/${PAW_SHARDS}`],
    })),
    ...SWEEP_RANGES.map((range, i) => ({
      name: `preview-furigana-sweep ${i + 1}/${SWEEP_RANGES.length} (bagian ${range[0]}..${range[1]})`,
      preview: true,
      specs: ['tests/e2e/furigana-sweep.spec.ts'],
      extraArgs: ['--fully-parallel'],
      ranges: [range],
    })),
    ...READING_FIT_GROUPS.map((ranges, i) => ({
      name: `preview-reading-fit ${i + 1}/${READING_FIT_GROUPS.length} (bagian ${ranges[0][0]}..${ranges.at(-1)[1]})`,
      preview: true,
      specs: ['tests/e2e/reading-fit.spec.ts'],
      extraArgs: ['--fully-parallel'],
      ranges,
    })),
    {
      name: 'dev-server-specs',
      preview: false,
      specs: devSpecs,
      extraArgs: ['--fully-parallel'],
    },
  ]
  const shards = Object.fromEntries(list.map((shard, i) => [i + 1, shard]))

  // Pastikan seluruh file spec di tests/e2e/ masuk tepat ke rencana shard tanpa ada yang tercecer.
  const covered = new Set(Object.values(shards).flatMap((shard) => shard.specs))
  const missing = allSpecs.filter((spec) => !covered.has(spec))
  if (missing.length > 0) {
    throw new Error(`Spec belum masuk shard mana pun: ${missing.join(', ')}`)
  }
  return { allSpecs, shards }
}

const arg = process.argv[2]
const { allSpecs, shards } = buildShards()

if (arg === '--count') {
  console.log(Object.keys(shards).length)
  process.exit(0)
}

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
  console.error(
    `Gunakan: node tools/ci/run-e2e-shard.mjs <1..${Object.keys(shards).length}|--verify|--count>`,
  )
  process.exit(2)
}

const workers = process.env.E2E_WORKERS ?? (shard.ranges ? '2' : '3')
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

if (shard.ranges) {
  // Tiap rentang bagian (P0..P1) dijalankan dengan 2 worker supaya tiap tes jauh di bawah batas 580 detik pada
  // runner 2 vCPU, lalu laporannya digabung jadi satu HTML report.
  const ranges = shard.ranges
  const BLOB_DIR = path.resolve('blob-report-parts')
  rmSync(BLOB_DIR, { recursive: true, force: true })
  let exitCode = 0
  for (let i = 0; i < ranges.length; i++) {
    const [p0, p1] = ranges[i]
    const status = runPlaywright(['--reporter=list,blob'], {
      P0: p0,
      P1: p1,
      // Berkas eksplisit per rentang: blob reporter tidak membersihkan folder bersama, jadi semua rentang ikut
      // tergabung di laporan HTML (dengan PLAYWRIGHT_BLOB_OUTPUT_NAME hanya rentang terakhir yang tersisa).
      PLAYWRIGHT_BLOB_OUTPUT_FILE: path.resolve(BLOB_DIR, `shard${arg}-part${i + 1}.zip`),
    })
    if (status !== 0 && exitCode === 0) exitCode = status
  }
  spawnSync('npx', ['playwright', 'merge-reports', '--reporter=html', BLOB_DIR], {
    stdio: 'inherit',
    env: baseEnv,
  })
  process.exit(exitCode)
}

process.exit(runPlaywright(['--reporter=list,html']))
