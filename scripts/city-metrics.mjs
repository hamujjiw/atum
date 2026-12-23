// Cetak Biru Kota (docs/Cetak_Biru_Kota_atum.md): ukur bentuk, kepadatan, dan alur tiap kota dari content/,
// bandingkan kota baru dengan patokan (rentang gabungan Fukuoka dan Hiroshima), lalu cetak tabel Markdown.
//   node scripts/city-metrics.mjs           tabel kota berdampingan + hasil pemeriksaan
//   node scripts/city-metrics.mjs --check   hanya pemeriksaan (dipakai check:content)
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = new URL('../content/', import.meta.url)
const read = (path) => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8'))

/** Kota peta Paw dan nomor Paw-nya. Kota tanpa berkas Paw dilewati ("belum ada"). */
export const CITIES = [
  { id: 'fukuoka', name: 'Fukuoka', range: [1, 24] },
  { id: 'hiroshima', name: 'Hiroshima', range: [25, 48] },
  // Semua kota N5, N4, dan N3 seragam 24 Paw per kota (total 168 Paw).
  { id: 'okayama', name: 'Okayama', range: [49, 72] },
  { id: 'kobe', name: 'Kobe', range: [73, 96] },
  { id: 'osaka', name: 'Osaka', range: [97, 120] },
  { id: 'kyoto', name: 'Kyoto', range: [121, 144] },
  { id: 'nagoya', name: 'Nagoya', range: [145, 168] },
  { id: 'shizuoka', name: 'Shizuoka', range: [169, 192] },
  { id: 'yokohama', name: 'Yokohama', range: [193, 216] },
  { id: 'tokyo', name: 'Tokyo', range: [217, 240] },
  { id: 'sendai', name: 'Sendai', range: [241, 264] },
]
export const BASELINE = ['fukuoka', 'hiroshima']
const PAWS_PER_STAGE = 2
const FINGERS = ['one', 'two', 'three', 'four']
const BUILD_FINGERS = ['one', 'two', 'three']
const TYPES = ['L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L09']
const typeOf = (q) =>
  q.kind === 'drill'
    ? q.type
    : { write: 'L07', match: 'L05', read: 'L03', carrier: 'L03', listen: 'L02' }[q.kind]

const pawFile = (n) => `paw-${String(n).padStart(2, '0')}.json`

const sum = (xs) => xs.reduce((a, b) => a + b, 0)
const mean = (xs) => (xs.length ? sum(xs) / xs.length : 0)
const median = (xs) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const hira = (text) =>
  text.normalize('NFKC').replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))

function sessionsOf(step) {
  return (
    step.sessions ?? [{ cards: step.cards, exercises: step.exercises.map((q) => q.key) }]
  ).map(({ cards, exercises }) => ({ cards, exercises }))
}

/** Ukuran satu Paw. `known` = bentuk (jp dan ejaan) dan key kata dari Paw sebelumnya, diperbarui di sini. */
function measurePaw(paw, known) {
  const wordKeys = new Set(paw.words.map((w) => w.key))
  const patterns = new Set()
  const sessionNew = []
  const types = Object.fromEntries(TYPES.map((t) => [t, 0]))
  let total = 0
  let build = 0
  let sessions = 0
  const taughtHere = new Set()
  let kanjiNoWord = []
  for (const step of paw.steps) {
    const byKey = new Map(step.exercises.map((q) => [q.key, q]))
    for (const { cards, exercises } of sessionsOf(step)) {
      sessions += 1
      const fresh = new Set()
      for (const card of cards) {
        for (const key of card.words ?? [])
          if (wordKeys.has(key) && !taughtHere.has(key)) fresh.add(key)
        if (card.pattern) patterns.add(card.pattern)
      }
      for (const key of fresh) taughtHere.add(key)
      // G33: kanji tampil lewat kata yang sudah dikenal (dari Paw sebelumnya atau sudah dikenalkan di Paw ini).
      for (const card of cards) {
        if (!card.carrier) continue
        const carrier = (paw.carriers ?? []).find(
          (c) => c.char === card.carrier || c.word === card.carrier,
        )
        const word = carrier?.word
        if (!word || !(known.keys.has(word) || taughtHere.has(word)))
          kanjiNoWord.push(carrier?.char ?? card.carrier)
      }
      sessionNew.push(fresh.size)
      for (const key of exercises) {
        const type = typeOf(byKey.get(key) ?? {})
        if (!type) continue
        total += 1
        types[type] = (types[type] ?? 0) + 1
        if ((type === 'L06' || type === 'L07') && BUILD_FINGERS.includes(step.key)) build += 1
      }
    }
  }
  // G3: kata Paw sebelumnya tidak dikenalkan ulang lewat jp atau ejaan yang sama, kecuali arti baru (newSense).
  const reintroduced = []
  for (const word of paw.words) {
    const forms = [word.jp, ...(word.spellings ?? [])].map(hira)
    if (!word.newSense && forms.some((form) => known.forms.has(form))) reintroduced.push(word.key)
  }
  for (const word of paw.words) {
    known.keys.add(word.key)
    for (const form of [word.jp, ...(word.spellings ?? [])]) known.forms.add(hira(form))
  }
  const buildTotal = paw.steps
    .filter((s) => BUILD_FINGERS.includes(s.key))
    .flatMap((s) => {
      const byKey = new Map(s.exercises.map((q) => [q.key, q]))
      return sessionsOf(s).flatMap(({ exercises }) =>
        exercises.map((k) => typeOf(byKey.get(k) ?? {})),
      )
    }).length
  return {
    id: paw.id,
    fingers: paw.steps.filter((s) => FINGERS.includes(s.key)).length,
    sessions,
    sessionNew,
    words: paw.words.length,
    patterns: patterns.size,
    kanji: (paw.carriers ?? []).map((c) => c.char),
    buildShare: buildTotal ? build / buildTotal : 0,
    typeShare: Object.fromEntries(TYPES.map((t) => [t, total ? types[t] / total : 0])),
    reintroduced,
    kanjiNoWord,
  }
}

function stageCity(stages) {
  const byStage = new Map()
  const byUnit = new Map()
  for (const stage of stages.stages) {
    byStage.set(stage.id, stage.city)
    for (const unit of stage.units ?? []) byUnit.set(unit.id, stage.city)
  }
  return { byStage, byUnit }
}

export function measureCities() {
  const stages = read('stages.json')
  const { byStage, byUnit } = stageCity(stages)
  const letters = read('letters.json').letters
  const chats = read('chats.json').chats
  const stories = read('stories.json').stories
  const known = { keys: new Set(), forms: new Set() }
  const kanjiOwner = new Map()
  const clashes = []
  const out = []
  for (const city of CITIES) {
    const paws = []
    for (let n = city.range[0]; n <= city.range[1]; n += 1) {
      if (!existsSync(new URL(pawFile(n), ROOT))) continue
      paws.push(measurePaw(read(pawFile(n)), known))
    }
    if (!paws.length) {
      out.push({ ...city, present: false })
      continue
    }
    for (const paw of paws)
      for (const char of paw.kanji) {
        if (kanjiOwner.has(char)) clashes.push(`${char} (${kanjiOwner.get(char)} dan ${paw.id})`)
        else kanjiOwner.set(char, paw.id)
      }
    const sessionNew = paws.flatMap((p) => p.sessionNew)
    const kanjiPer = paws.map((p) => p.kanji.length)
    const tahap = Math.ceil(paws.length / PAWS_PER_STAGE)
    // Kegiatan kota tanpa unit lama (Osaka) tersambung langsung ke id Paw kotanya.
    const inCity = (unit) => {
      const paw = /^paw-(\d+)$/.exec(unit)
      return paw
        ? Number(paw[1]) >= city.range[0] && Number(paw[1]) <= city.range[1]
        : byUnit.get(unit) === city.id
    }
    const pawStageCity = (stageId) => {
      const bases = {
        fukuoka: 1000,
        hiroshima: 2000,
        okayama: 3000,
        kobe: 4000,
        osaka: 5000,
        kyoto: 6000,
        nagoya: 7000,
        yokohama: 8000,
        tokyo: 9000,
        shizuoka: 10000,
        sendai: 11000,
      }
      return Object.entries(bases).find(([, base]) => stageId > base && stageId <= base + 12)?.[0]
    }
    out.push({
      ...city,
      present: true,
      paws,
      m: {
        paws: paws.length,
        tahap,
        fingers: paws.map((p) => p.fingers),
        sessions: paws.map((p) => p.sessions),
        exams: tahap + 1,
        letters: letters.filter((l) => (byStage.get(l.stage) ?? pawStageCity(l.stage)) === city.id)
          .length,
        chats: chats.filter((c) => inCity(c.unit)).length,
        stories: stories.filter((s) => inCity(s.unit)).length,
        sessionNew,
        sessionNewMean: mean(sessionNew),
        words: paws.map((p) => p.words),
        patterns: paws.map((p) => p.patterns),
        kanji: kanjiPer,
        kanjiTotal: sum(kanjiPer),
        kanjiMean: mean(kanjiPer),
        kanjiSpread: Math.max(...kanjiPer) - Math.min(...kanjiPer),
        buildShare: paws.map((p) => p.buildShare),
        typeShare: Object.fromEntries(TYPES.map((t) => [t, paws.map((p) => p.typeShare[t])])),
        reintroduced: paws.flatMap((p) => p.reintroduced.map((k) => `${p.id}:${k}`)),
        kanjiNoWord: paws.flatMap((p) => p.kanjiNoWord.map((k) => `${p.id}:${k}`)),
        firstWords: paws[0].words,
        firstKanji: paws[0].kanji.length,
        medianWords: median(paws.map((p) => p.words)),
        medianKanji: median(kanjiPer),
      },
    })
  }
  return { cities: out, clashes }
}

/**
 * Metrik yang dibandingkan. `kind`:
 *   range: nilai (atau semua nilai per Paw/sesi) harus di dalam rentang gabungan patokan;
 *   zero:  harus 0 (aturan mutlak, berlaku untuk semua kota);
 *   first: Paw pertama kota baru paling berat sama dengan median kotanya.
 */
export const METRICS = [
  { key: 'paws', group: 'Bentuk', label: 'Paw', kind: 'range' },
  { key: 'tahap', group: 'Bentuk', label: 'Tahap', kind: 'range' },
  { key: 'fingers', group: 'Bentuk', label: 'Jari per Paw', kind: 'range' },
  { key: 'sessions', group: 'Bentuk', label: 'Sesi per Paw', kind: 'range' },
  { key: 'exams', group: 'Bentuk', label: 'Ujian (tahap + kota)', kind: 'range' },
  { key: 'letters', group: 'Bentuk', label: 'Surat', kind: 'range' },
  { key: 'chats', group: 'Bentuk', label: 'Obrolan', kind: 'range' },
  { key: 'stories', group: 'Bentuk', label: 'Cerita', kind: 'range' },
  { key: 'sessionNew', group: 'Kepadatan', label: 'Kata baru per sesi', kind: 'range' },
  {
    key: 'sessionNewMean',
    group: 'Kepadatan',
    label: 'Kata baru per sesi, rata-rata',
    kind: 'range',
    digits: 2,
  },
  { key: 'words', group: 'Kepadatan', label: 'Kata baru per Paw', kind: 'range' },
  { key: 'patterns', group: 'Kepadatan', label: 'Pola baru per Paw', kind: 'range' },
  { key: 'kanji', group: 'Kepadatan', label: 'Kanji baru per Paw', kind: 'range' },
  { key: 'kanjiTotal', group: 'Kepadatan', label: 'Kanji baru per kota', kind: 'range' },
  {
    key: 'kanjiMean',
    group: 'Kepadatan',
    label: 'Kanji baru per Paw, rata-rata',
    kind: 'range',
    digits: 2,
  },
  {
    key: 'kanjiSpread',
    group: 'Kepadatan',
    label: 'Sebaran kanji per Paw (maks - min)',
    kind: 'range',
  },
  {
    key: 'buildShare',
    group: 'Kepadatan',
    label: 'Proporsi L06/L07 di jari 1-3',
    kind: 'range',
    pct: true,
  },
  ...TYPES.map((t) => ({
    key: `type:${t}`,
    group: 'Kepadatan',
    label: `Proporsi ${t} per Paw`,
    kind: 'range',
    pct: true,
  })),
  {
    key: 'reintroduced',
    group: 'Alur',
    label: 'Kata lama dikenalkan ulang (tanpa newSense)',
    kind: 'zero',
  },
  { key: 'kanjiNoWord', group: 'Alur', label: 'Kanji tanpa kata dikenal', kind: 'zero' },
  {
    key: 'firstWords',
    group: 'Alur',
    label: 'Kata baru Paw pertama (maks = median kota)',
    kind: 'first',
    median: 'medianWords',
  },
  {
    key: 'firstKanji',
    group: 'Alur',
    label: 'Kanji baru Paw pertama (maks = median kota)',
    kind: 'first',
    median: 'medianKanji',
  },
]

const valueOf = (city, key) =>
  key.startsWith('type:') ? city.m.typeShare[key.slice(5)] : city.m[key]
const flat = (v) => (Array.isArray(v) ? v : [v])

const oneOf = (metric) => (x) =>
  metric.pct ? `${(x * 100).toFixed(1)}%` : metric.digits ? x.toFixed(metric.digits) : String(x)

const fmtRange = (metric, [lo, hi]) => {
  const one = oneOf(metric)
  return lo === hi ? one(lo) : `${one(lo)}-${one(hi)}`
}

function fmt(metric, v) {
  if (Array.isArray(v) && (metric.kind === 'zero' || typeof v[0] === 'string'))
    return String(v.length)
  const one = oneOf(metric)
  if (!Array.isArray(v)) return one(v)
  if (!v.length) return '-'
  const lo = Math.min(...v)
  const hi = Math.max(...v)
  return lo === hi ? one(lo) : `${one(lo)}-${one(hi)} (med ${one(median(v))})`
}

export function loadExceptions() {
  const url = new URL('./city-blueprint-exceptions.json', import.meta.url)
  return existsSync(url) ? JSON.parse(readFileSync(url, 'utf8')).exceptions : []
}

/** Kota yang belum rilis (`HIDDEN_CITIES` di src/domain/city.ts), dibaca dari sumbernya supaya satu tempat. */
export function hiddenCities() {
  const source = readFileSync(new URL('../src/domain/city.ts', import.meta.url), 'utf8')
  if (/N2_RELEASED: boolean = true/.test(source)) return []
  const list = source.match(/HIDDEN_CITIES[^=]*= N2_RELEASED\s*\? \[\]\s*: \[([^\]]*)\]/)?.[1]
  if (!list) throw new Error('HIDDEN_CITIES di src/domain/city.ts tidak terbaca')
  return [...list.matchAll(/'([^']+)'/g)].map((match) => match[1])
}

const within = (xs, [lo, hi]) => xs.every((x) => x >= lo - 1e-9 && x <= hi + 1e-9)

/** Hasil pemeriksaan per kota baru (di luar patokan). */
export function checkCities(
  measured = measureCities(),
  exceptions = loadExceptions(),
  hidden = hiddenCities(),
) {
  const { cities, clashes } = measured
  const base = cities.filter((c) => c.present && BASELINE.includes(c.id))
  const problems = []
  const notes = []
  if (clashes.length) problems.push(`kanji dikenalkan dua kali: ${clashes.join(', ')}`)
  for (const city of cities.filter((c) => c.present)) {
    const isBase = BASELINE.includes(city.id)
    // Kota yang sedang dibangun: selama masih tersembunyi, pelanggarannya dilaporkan sebagai catatan, bukan error.
    const building = exceptions.find((e) => e.city === city.id && e.building)
    const underConstruction = building && hidden.includes(city.id)
    for (const metric of METRICS) {
      const v = valueOf(city, metric.key)
      const fail = (why) =>
        underConstruction
          ? notes.push(`${city.name}: ${metric.label} ${why} (sedang dibangun: ${building.name})`)
          : problems.push(`${city.name}: ${metric.label} ${why}`)
      if (metric.kind === 'zero') {
        if (!flat(v).length) continue
        // Patokan N5 dilaporkan, tidak digagalkan: aturan alur berlaku mutlak mulai kota baru.
        if (isBase)
          notes.push(`${city.name}: ${metric.label} = ${flat(v).length} (patokan, tidak diperiksa)`)
        else fail(`= ${flat(v).length}: ${flat(v).slice(0, 8).join(', ')}`)
        continue
      }
      if (isBase) continue
      if (metric.kind === 'first') {
        const max = city.m[metric.median]
        if (v > max) fail(`${v} lebih dari median kota ${max}`)
        continue
      }
      // Metrik alur tidak bisa dikecualikan; metrik rentang bisa, lewat city-blueprint-exceptions.json.
      const exception = exceptions.find((e) => e.city === city.id && e.metric === metric.key)
      const all = base.flatMap((c) => flat(valueOf(c, metric.key)))
      const range = exception?.range ?? [Math.min(...all), Math.max(...all)]
      const ok = within(flat(v), range)
      if (exception) {
        if (!exception.range)
          notes.push(`${city.name}: ${metric.label} dilewati (pengecualian ${exception.name})`)
        else if (ok)
          notes.push(`${city.name}: ${metric.label} memakai pengecualian ${exception.name}`)
        else
          fail(
            `${fmt(metric, v)} di luar ${fmtRange(metric, range)} (pengecualian ${exception.name})`,
          )
      } else if (!ok) fail(`${fmt(metric, v)} di luar patokan ${fmtRange(metric, range)}`)
    }
  }
  return { problems, notes }
}

export function markdownTable(measured = measureCities()) {
  const { cities } = measured
  const present = cities.filter((c) => c.present)
  const base = present.filter((c) => BASELINE.includes(c.id))
  const head = [
    'Metrik',
    'Kunci',
    ...cities.map((c) => `${c.name} (Paw ${c.range[0]}-${c.range[1]})`),
    'Patokan',
  ]
  const rows = [head, head.map(() => '---')]
  let group = ''
  for (const metric of METRICS) {
    if (metric.group !== group) {
      group = metric.group
      rows.push([`**${group}**`, '', ...cities.map(() => ''), ''])
    }
    const cells = cities.map((c) => (c.present ? fmt(metric, valueOf(c, metric.key)) : 'belum ada'))
    let patokan = ''
    if (metric.kind === 'zero') patokan = '0'
    else if (metric.kind === 'first') patokan = '<= median'
    else {
      const all = base.flatMap((c) => flat(valueOf(c, metric.key)))
      patokan = fmtRange(metric, [Math.min(...all), Math.max(...all)])
    }
    rows.push([metric.label, `\`${metric.key}\``, ...cells, patokan])
  }
  return rows.map((r) => `| ${r.join(' | ')} |`).join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const measured = measureCities()
  const { problems, notes } = checkCities(measured)
  if (!process.argv.includes('--check')) console.log(`${markdownTable(measured)}\n`)
  for (const note of notes) console.log(`catatan: ${note}`)
  for (const problem of problems) console.log(`ERROR cetak biru: ${problem}`)
  console.log(`Cetak biru kota: ${problems.length} pelanggaran`)
  process.exit(problems.length ? 1 : 0)
}
