// Mengumpulkan semua teks Jepang yang bisa diputar aplikasi, beserta versi pelannya.
// Tiap teks masuk satu paket kecil supaya satu sesi tidak perlu mengunduh banyak: paket 0 untuk tes penempatan,
// paket 1 sampai 16 untuk unit tempat teks itu pertama kali dipakai, 100 + tahap untuk kalimat yang hanya ada
// di ujian tahap, dan 200 ke atas untuk paket fokus. Keluaran: scripts/voice/texts.json, dipakai
// scripts/voice/synth.mjs.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
import { classifyVoicePack } from './buckets.mjs'
import { withPauses } from './shared.mjs'

const JP = /[぀-ヿ一-鿿]/
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { slowSpeechText } = await server.ssrLoadModule('/src/domain/slowSpeech.ts')
const { voiceKey, isSilent } = await server.ssrLoadModule('/src/domain/voice.ts')
const { itemSound } = await server.ssrLoadModule('/src/domain/itemSound.ts')
const { MASCOTS } = await server.ssrLoadModule('/src/domain/mascot.ts')
const { spokenSentence } = await server.ssrLoadModule('/src/domain/letters.ts')
const { speechGlossary, kanaOf } = await server.ssrLoadModule(
  '/src/services/local/contentService.ts',
)
const { pawPlayedTexts } = await server.ssrLoadModule('/scripts/voice/pawPlayed.ts')
await server.close()

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name))
      : entry.name.endsWith('.json') && entry.name !== 'strokes.json'
        ? [join(dir, entry.name)]
        : [],
  )

// Kata berhuruf は/へ yang tidak ada di glosarium (kata Kotoba N3, kata Paw, dan bentuk kata kerjanya): tanpa ini
// suara pelan memenggalnya di は/へ lalu menulis partikel (おはよう jadi お、わ、よう).
const HA_HE_FORMS = [
  'はねました',
  'はりました',
  'はらいました',
  'しはらいました',
  'はしりました',
  'はしります',
  'はやります',
  'はぶきます',
  'はげまして',
  'はなれて',
  'はなれる',
  'はからない',
  'はかって',
  'しごとも',
  'じはん',
  'くじはん',
  'じゅうじはん',
  'ねむりたい',
  'はなやか',
  'はこばせました',
  'はらわない',
  'はらって',
  'へらして',
  'へらします',
  'へりました',
  'へんきん',
  'へんぴんしました',
  'はいけんしました',
  'このはこ',
  'そのはこ',
  'ふるいはし',
  'きれいなはな',
  'にはこを',
  'みせがわ',
  'ひはんした',
  'だらしない',
]
const slowWords = new Set(HA_HE_FORMS)
const collectWords = (value) => {
  if (Array.isArray(value)) value.forEach(collectWords)
  else if (value && typeof value === 'object')
    for (const [field, inner] of Object.entries(value)) {
      if (typeof inner !== 'string') collectWords(inner)
      else if (
        /^(jp|kana|audioText)$/.test(field) &&
        /^[ぁ-ゖー]{2,7}$/.test(inner) &&
        /[はへ]/.test(inner) &&
        !/[はへ]$/.test(inner) &&
        // Kata pendek berawalan は/へ (はし, はく) bentrok dengan partikel + kata lain (は・しごと).
        !/^[はへ].{0,2}$/.test(inner) &&
        !/[でにとの]は/.test(inner)
      )
        slowWords.add(inner)
    }
}
for (const file of readdirSync('content'))
  if (/^(items|kotoba-n3|paw-\d+)\.json$/.test(file))
    collectWords(JSON.parse(readFileSync(join('content', file), 'utf8')))
const slowGlossary = new Map([
  ...[...slowWords].map((word) => [word, { romaji: '', meaning: '' }]),
  ...speechGlossary,
])

const texts = new Map()
const recorded = JSON.parse(readFileSync('src/assets/voice/index.json', 'utf8')).clips
const KANJI_OR_DIGIT = /[一-鿿々0-9]/
// Pedoman G45: kalimat yang kini ditulis dengan kanji memakai rekaman teks kananya (audioService mencoba
// kanaOf(teks) kalau teks berkanjinya tidak punya klip), jadi hanya bacaan yang berubah atau baru yang direkam.
// Teks berkanji yang sudah punya klip sendiri tetap memakai klip itu.
const spokenText = (clean, slow, speaker) => {
  if (!KANJI_OR_DIGIT.test(clean) || voiceKey(clean, slow, speaker) in recorded) return clean
  const kana = kanaOf(clean)
  return KANJI_OR_DIGIT.test(kana) ? clean : kana
}
const markCity = (entry, city) => {
  if (city && !entry.cities?.includes(city)) (entry.cities ??= []).push(city)
}
// Urutan prioritas paket mengikuti alur kurikulum (bukan nilai angka mentah) agar kalimat bersama di Paw awal
// tidak tersedot ke paket latsol/ujian/kota lebih lanjut (mis. 152 < 311).
const BUCKET_RANK = {
  core: 0,
  fukuoka: 1,
  hiroshima: 2,
  okayama: 3,
  kobe: 4,
  osaka: 5,
  kyoto: 6,
  nagoya: 7,
  'kotoba-n3': 8,
  n2: 9,
  focus: 10,
  exams: 11,
  simulasi: 12,
  latsol: 13,
  jft: 14,
}
const earlierPack = (a, b) => {
  const rankA = BUCKET_RANK[classifyVoicePack(a)] ?? 99
  const rankB = BUCKET_RANK[classifyVoicePack(b)] ?? 99
  if (rankA !== rankB) return rankA < rankB ? a : b
  // Di Fukuoka, Paw aktif (311..334) didahulukan daripada unit lama/glosarium (1..16) agar klip satu Paw rapat.
  const subA = a >= 311 && a <= 334 ? a - 311 : a + 100
  const subB = b >= 311 && b <= 334 ? b - 311 : b + 100
  return subA <= subB ? a : b
}
// Tombol pelan hanya ada untuk teks audio (audioText), jadi versi pelan dibuat untuk teks itu saja.
const add = (text, slow, pack, fallback, city) => {
  const clean = spokenText(text.trim().replace(/・/g, '、'), slow)
  // Lewati penjelasan campuran bahasa Indonesia dan label pola seperti 〜は〜です.
  if (!JP.test(clean) || /^[っッー]+$/.test(clean) || /[A-Za-z〜~]/.test(clean)) return
  const key = voiceKey(clean, slow)
  const known = texts.get(key)
  if (known) {
    if (!fallback) known.pack = earlierPack(known.pack, pack)
    markCity(known, city)
    return
  }
  // Kata satu suku kata (partikel, 二, 五) dan kanji tunggal tanpa bacaan tidak dibuatkan klip: dibacakan
  // sendirian, yang pertama selalu berdesah dan yang kedua sering salah baca.
  if (isSilent(kanaOf(clean))) return
  // Kanji dibacakan dari bacaan kananya supaya mesin suara tidak salah baca (日 bisa ひ atau にち).
  // Versi pelan selalu dibuat, juga untuk kata utuh yang tidak perlu dipenggal: tombol kura-kura
  // tidak boleh diam.
  const paced = slow ? slowSpeechText(clean, slowGlossary) : clean
  const reading = slow ? kanaOf(paced) : withPauses(kanaOf(paced))
  const entry = { key, text: reading, slow, pack }
  markCity(entry, city)
  texts.set(key, entry)
}

/**
 * Kalimat yang diucapkan kucing tertentu di obrolan dan cerita bergambar mendapat klip dengan suara kucing itu
 * (`speaker`), di samping klip suara soal pelajaran. Versi pelannya tidak dibuat karena layar itu tanpa tombol pelan.
 */
const addSpoken = (text, speaker, pack, city) => {
  const clean = spokenText(text.trim(), false, speaker)
  if (!JP.test(clean) || isSilent(kanaOf(clean))) return
  const key = voiceKey(clean, false, speaker)
  const known = texts.get(key)
  if (known) {
    known.pack = earlierPack(known.pack, pack)
    markCity(known, city)
    return
  }
  const reading = withPauses(kanaOf(clean))
  const entry = { key, text: reading, slow: false, pack, speaker }
  markCity(entry, city)
  texts.set(key, entry)
}

// Bacaan on dan kun di kartu kanji hanya ditampilkan, tidak diputar.
const SILENT = new Set(['on', 'kun'])

const walk = (value, field, pack, fallback = false, city) => {
  if (SILENT.has(field)) return
  // Huruf di tab Huruf tidak diberi suara, jadi tabel kana dan butir huruf dilewati.
  if (value && typeof value === 'object' && !Array.isArray(value) && value.type === 'kana') return
  if (typeof value === 'string') {
    add(value, false, pack, fallback, city)
    if (field === 'audioText') add(value, true, pack, fallback, city)
  } else if (Array.isArray(value)) value.forEach((item) => walk(item, field, pack, fallback, city))
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([key, item]) => walk(item, key, pack, fallback, city))
}

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const course = read('content/stages.json')
const PLACEMENT_PACK = 0
const EXAM_PACK = 100
const FOCUS_PACK = 200
const unitPack = new Map()
const itemPack = new Map()
for (const unit of course.stages.flatMap((stage) => stage.units)) {
  const pack = unitPack.size + 1
  unitPack.set(unit.id, pack)
  for (const id of unit.items) if (!itemPack.has(id)) itemPack.set(id, pack)
}
;(course.focus ?? []).forEach((focus, index) => unitPack.set(focus.id, FOCUS_PACK + index))

const placement = read('content/placement.json')
walk(placement, undefined, PLACEMENT_PACK)
// Kata tahap kana dan tes bagian kana (diputar di soal baca, dengar, dan ketik).
for (const banks of Object.values(read('content/kana-stage.json')))
  for (const [word] of banks.flat()) add(word, false, PLACEMENT_PACK, false, 'fukuoka')
const cityByStage = new Map(course.stages.map((stage) => [stage.id, stage.city]))
const cityByUnit = new Map(
  course.stages.flatMap((stage) => stage.units.map((unit) => [unit.id, stage.city])),
)
for (const checkpoint of placement.kosakata)
  walk(checkpoint, undefined, PLACEMENT_PACK, false, cityByStage.get(checkpoint.stage))
for (const file of files('content/units')) {
  const unit = file.replace(/^.*[\\/]|\.json$/g, '')
  walk(read(file), undefined, unitPack.get(unit) ?? 1, false, cityByUnit.get(unit))
}
for (const file of files('content/exams')) {
  const stage = Number(/tahap-(\d+)/.exec(file)?.[1] ?? 1)
  walk(read(file), undefined, EXAM_PACK + stage, false, cityByStage.get(stage))
}
for (const chat of read('content/chats.json').chats)
  if (unitPack.has(chat.unit))
    walk(chat.turns, undefined, unitPack.get(chat.unit), false, cityByUnit.get(chat.unit))
for (const item of read('content/items.json')) {
  const pack = itemPack.get(item.id) ?? 1
  walk(item, undefined, pack)
  // Bacaan yang tampil di atas kanji (学 = がく) diputar sendiri, terpisah dari kata contohnya.
  if (item.type === 'kanji') for (const slow of [false, true]) add(itemSound(item).text, slow, pack)
}
// Fukuoka Paw 01–24 memakai paket asal terpisah (311–334) supaya kalimat uniknya tidak menumpuk di paket 1.
const FUKUOKA_PAW_PACK = 310
for (const { jp } of read('content/paw-02.json').words)
  add(jp, false, FUKUOKA_PAW_PACK + 2, false, 'fukuoka')
// Paw 03 ke atas: kata, contoh kartu, dan kalimat latihan (beserta versi pelannya).
// Paw 01–24 milik Fukuoka (311–334); Paw 25–48 milik Hiroshima (paket unit h-u1..h-u18);
// Paw 49–64 milik Okayama (paket unit k2-u1..k2-u16); Paw 65–72 (Okayama) memakai 161–168;
// Paw 73–96 (Kobe) memakai 171–194 agar tidak bertabrakan dengan 161–168.
const OKAYAMA_EXTRA_PACK = 160
const KOBE_PACK = 170
// Osaka (Paw 97–120) punya paket sendiri per tahap peta (401–412), di atas nomor paket kota lama, supaya kalimat
// yang sama dengan isi kota lama tetap di paket lamanya.
const OSAKA_PACK = 400
// Kyoto (Paw 121–144) sama seperti Osaka: paket sendiri per tahap peta (501–512) dan paket tiket 500.
const KYOTO_PACK = 500
// Nagoya (Paw 145–168) juga: paket sendiri per tahap peta (601–612) dan paket tiket 600.
const NAGOYA_PACK = 600
// Shizuoka (Paw 169–192, N2): paket per tahap peta (651–662) dan paket tiket 650.
const SHIZUOKA_PACK = 650
// Yokohama (Paw 193–216, N2): paket per tahap peta (701–712) dan paket tiket 700.
const YOKOHAMA_PACK = 700
// Tokyo (Paw 217–240, N2): paket per tahap peta (801–812) dan paket tiket 800.
const TOKYO_PACK = 800
// Sendai (Paw 241–264, N2): paket per tahap peta (901–912) dan paket tiket 900.
const SENDAI_PACK = 900
const pawCityAndPack = (pawNum) => {
  if (pawNum >= 241 && pawNum <= 264) {
    return { city: 'sendai', pack: SENDAI_PACK + Math.ceil((pawNum - 240) / 2), extended: true }
  }
  if (pawNum >= 217 && pawNum <= 240) {
    return { city: 'tokyo', pack: TOKYO_PACK + Math.ceil((pawNum - 216) / 2), extended: true }
  }
  if (pawNum >= 193 && pawNum <= 216) {
    return { city: 'yokohama', pack: YOKOHAMA_PACK + Math.ceil((pawNum - 192) / 2), extended: true }
  }
  if (pawNum >= 169 && pawNum <= 192) {
    return { city: 'shizuoka', pack: SHIZUOKA_PACK + Math.ceil((pawNum - 168) / 2), extended: true }
  }
  if (pawNum >= 145 && pawNum <= 168) {
    return { city: 'nagoya', pack: NAGOYA_PACK + Math.ceil((pawNum - 144) / 2), extended: true }
  }
  if (pawNum >= 121 && pawNum <= 144) {
    return { city: 'kyoto', pack: KYOTO_PACK + Math.ceil((pawNum - 120) / 2), extended: true }
  }
  if (pawNum >= 97 && pawNum <= 120) {
    return { city: 'osaka', pack: OSAKA_PACK + Math.ceil((pawNum - 96) / 2), extended: true }
  }
  if (pawNum >= 73 && pawNum <= 96) {
    return { city: 'kobe', pack: KOBE_PACK + pawNum - 72, extended: true }
  }
  if (pawNum >= 65 && pawNum <= 72) {
    return { city: 'okayama', pack: OKAYAMA_EXTRA_PACK + pawNum - 64, extended: true }
  }
  if (pawNum >= 49 && pawNum <= 64) {
    return {
      city: 'okayama',
      pack: unitPack.get(`k2-u${pawNum - 48}`) ?? unitPack.get('k2-u1') ?? 1,
      extended: true,
    }
  }
  if (pawNum >= 25) {
    return {
      city: 'hiroshima',
      pack: unitPack.get(`h-u${Math.min(18, pawNum - 24)}`) ?? unitPack.get('h-u1') ?? 1,
      extended: true,
    }
  }
  if (pawNum >= 1 && pawNum <= 24) {
    return { city: 'fukuoka', pack: FUKUOKA_PAW_PACK + pawNum, extended: false }
  }
  return { city: 'fukuoka', pack: 1, extended: false }
}
// Kegiatan kota tanpa unit lama (Osaka) tersambung ke id Paw, jadi paket dan kotanya ikut Paw itu.
const activityVoice = (unit) => {
  const paw = /^paw-(\d+)$/.exec(unit ?? '')
  return paw
    ? pawCityAndPack(Number(paw[1]))
    : { pack: unitPack.get(unit) ?? 1, city: cityByUnit.get(unit) }
}
for (const file of readdirSync('content')
  .filter((name) => /^paw-(0[3-9]|[1-9]\d{1,2})\.json$/.test(name))
  .sort((a, b) => Number(a.slice(4, -5)) - Number(b.slice(4, -5)))) {
  const pawNum = Number(file.slice(4, -5))
  const { city, pack, extended } = pawCityAndPack(pawNum)
  const paw = read(join('content', file))
  const line = (jp) => [false, true].forEach((slow) => add(jp, slow, pack, false, city))
  for (const { jp } of paw.words) add(jp, false, pack, false, city)
  if (extended) {
    for (const carrier of paw.carriers ?? []) {
      if (carrier.example?.kana) add(carrier.example.kana, false, pack, false, city)
      if (carrier.example?.jp) add(carrier.example.jp, false, pack, false, city)
    }
  }
  for (const step of paw.steps) {
    for (const card of step.cards) for (const { jp } of card.examples ?? []) line(jp)
    for (const q of step.exercises) {
      if (q.kind === 'listen') for (const { jp } of q.lines) line(jp)
      // Soal dengar hasil generator (L02) juga butuh klip, walau kalimatnya tidak lagi ada di soal karangan.
      else if (q.kind === 'drill' && q.type === 'L02' && q.jp) line(q.jp)
      else if (extended && q.kind === 'read') for (const { jp } of q.lines) line(jp)
      else if (extended && q.kind === 'write') {
        if (q.example) line(q.example)
        if (q.context?.jp) line(q.context.jp)
      }
    }
  }
}
// Tes tiket Okayama → Kobe: daftarkan seluruh teks Jepang ke pack ujian terakhir Okayama.
{
  const ticketPack = EXAM_PACK + 16
  walk(read('content/tiket-kobe.json'), undefined, ticketPack, false, 'okayama')
}
// Tes tiket Kobe → Osaka: paket Osaka sendiri (400), supaya kalimat Kobe yang diujikan tetap di paket lamanya.
walk(read('content/tiket-osaka.json'), undefined, OSAKA_PACK, false, 'osaka')
walk(read('content/tiket-kyoto.json'), undefined, KYOTO_PACK, false, 'kyoto')
walk(read('content/tiket-nagoya.json'), undefined, NAGOYA_PACK, false, 'nagoya')
walk(read('content/tiket-shizuoka.json'), undefined, SHIZUOKA_PACK, false, 'shizuoka')
walk(read('content/tiket-yokohama.json'), undefined, YOKOHAMA_PACK, false, 'yokohama')
walk(read('content/tiket-tokyo.json'), undefined, TOKYO_PACK, false, 'tokyo')
walk(read('content/tiket-sendai.json'), undefined, SENDAI_PACK, false, 'sendai')
// Paw 01: kalimat peran disusun dari topik, pola, dan predikat.
{
  const paw = read('content/paw-01.json')
  const jp = Object.fromEntries(paw.words.map((word) => [word.key, word.jp]))
  const say = ({ pattern, topic, predicate }) =>
    jp[topic] + paw.patterns[pattern].topic + jp[predicate] + paw.patterns[pattern].ending
  const line = (entry) =>
    [false, true].forEach((slow) => add(say(entry), slow, FUKUOKA_PAW_PACK + 1, false, 'fukuoka'))
  for (const word of paw.words) add(word.jp, false, FUKUOKA_PAW_PACK + 1, false, 'fukuoka')
  for (const topic of ['self', 'you'])
    for (const predicate of ['student', 'teacher', 'pupil', 'exchange', 'japanese', 'indonesian'])
      for (const pattern of ['identity', 'deny']) line({ pattern, topic, predicate })
  for (const step of paw.steps) {
    for (const card of step.cards) (card.examples ?? []).forEach(line)
    for (const q of step.exercises)
      if (q.kind === 'read' || q.kind === 'listen') [...q.lines, ...q.choices.flat()].forEach(line)
  }
}
// Semua teks Paw yang benar-benar diputar pemutar (soal sesi buatan generator, dialog beberapa kalimat, versi pelan
// kartu kata, dan pilihan yang bersuara saat diketuk), supaya tidak diam.
for (const { paw, text, slow, fallback } of pawPlayedTexts()) {
  const { city, pack } = pawCityAndPack(paw)
  add(text, slow, pack, fallback ?? false, city)
}
// Lawan bicara di obrolan dipilih saat aplikasi berjalan, jadi kalimatnya dibuat dengan suara keempat kucing.
for (const chat of read('content/chats.json').chats) {
  const { pack, city } = activityVoice(chat.unit)
  if (!unitPack.has(chat.unit)) walk(chat.turns, undefined, pack, false, city)
  for (const turn of chat.turns) {
    if (turn.prompt?.jp) for (const mascot of MASCOTS) addSpoken(turn.prompt.jp, mascot, pack, city)
    if (!turn.typed) for (const choice of turn.choices ?? []) addSpoken(choice, 'me', pack, city)
  }
}
// Huruf di tab Huruf (dan kartu huruf di pelajaran) punya klip sendiri dengan suara guru. Kuncinya berawalan
// `kana|` supaya partikel seperti は di pelajaran tetap tanpa suara.
const LETTER_PACK = 300
const kana = read('content/kana.json')
for (const script of Object.values(kana))
  for (const cell of Object.values(script).flat(2)) {
    if (!cell?.kana) continue
    // Versi pelan untuk tombol kura-kura di soal dengar huruf (bunyi r, h, g, k yang mirip lebih jelas).
    for (const slow of [false, true]) {
      const key = voiceKey(cell.kana, slow, 'kana')
      if (!texts.has(key))
        texts.set(key, {
          key,
          text: cell.kana,
          words: cell.kana,
          slow,
          pack: LETTER_PACK,
          speaker: 'kana',
        })
    }
  }
for (const story of read('content/stories.json').stories) {
  const { pack, city } = activityVoice(story.unit)
  for (const panel of story.panels)
    for (const line of panel.lines ?? []) addSpoken(line.jp, line.who, pack, city)
}
// Latihan pesan minuman di kafe & kios stasiun (f-u5): sapaan dan balasan "…、どうぞ" untuk keempat maskot.
{
  const cafePack = unitPack.get('f-u5') ?? 1
  const cafeUnit = read('content/units/f-u5.json')
  const cafe = cafeUnit?.cafe
  if (cafe) {
    const itemsById = new Map(read('content/items.json').map((item) => [item.id, item]))
    const cafeLines = [
      cafe.practice?.line,
      cafe.delayed?.line,
      ...(cafe.drinks ?? []).map((id) => {
        const item = itemsById.get(id)
        return item ? `${item.jp}、どうぞ。` : null
      }),
    ].filter(Boolean)
    for (const line of cafeLines) {
      add(line, false, cafePack, false, 'fukuoka')
      for (const who of ['atum', 'miko', 'ace', 'mochi']) addSpoken(line, who, cafePack, 'fukuoka')
    }
  }
}
// Surat: tiap kalimat dibuat dengan suara pengirimnya (surat bersama memakai suara Atum, kecuali surat-h9 yang memakai Mochi;
// naskah tidak menandai pembicara per kalimat), tanpa versi pelan. {nama}さん direkam sebagai あなた (spokenSentence).
// Paketnya paket unit terakhir tahap pemicu surat.
const stageLastUnit = new Map(course.stages.map((stage) => [stage.id, stage.units.at(-1)?.id]))
const PAW_STAGE_BASES = {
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
const pawStageCity = (stageId) =>
  Object.entries(PAW_STAGE_BASES).find(([, base]) => stageId > base && stageId <= base + 12)?.[0]
const PAW_CITY_FIRST = {
  fukuoka: 1,
  hiroshima: 25,
  okayama: 49,
  kobe: 73,
  osaka: 97,
  kyoto: 121,
  nagoya: 145,
  shizuoka: 169,
  yokohama: 193,
  tokyo: 217,
  sendai: 241,
}
for (const letter of read('content/letters.json').letters) {
  // Surat yang tersambung ke tahap Paw (termasuk N3/N2 dan tahap Paw tambahan): paketnya Paw terakhir tahap peta pemicunya.
  const letterCity = cityByStage.get(letter.stage) ?? pawStageCity(letter.stage)
  const pawFirst = PAW_CITY_FIRST[letterCity]
  const { pack, city } =
    pawFirst && letter.pawStage && !stageLastUnit.get(letter.stage)
      ? activityVoice(`paw-${String(pawFirst - 1 + 2 * letter.pawStage).padStart(2, '0')}`)
      : {
          pack: unitPack.get(stageLastUnit.get(letter.stage)) ?? 1,
          city: letterCity,
        }
  // Sama dengan letterSpeaker di src/domain/letters.ts.
  const speaker =
    letter.id === 'surat-h9' ? 'mochi' : letter.sender === 'bersama' ? 'atum' : letter.sender
  for (const sheet of letter.sheets)
    for (const para of sheet.paras) {
      if (para.kind !== 'body') continue
      for (const sentence of para.jp.match(/[^。？！]+[。？！]?/g) ?? [])
        addSpoken(spokenSentence(sentence), speaker, pack, city)
    }
}
// Bagian mendengar simulasi N5, N4, dan N3 (paket 150, 151, 154): baris rekaman dengan suara pembicaranya (`guide` memakai suara soal pelajaran) dan
// pilihan yang diucapkan dengan suara kucingmu, tanpa versi pelan karena diputar sekali tanpa tombol pelan.
for (const [file, pack] of [
  ['content/simulasi-n5.json', 150],
  ['content/simulasi-n4.json', 151],
  ['content/simulasi-n3.json', 154],
  ['content/simulasi-n2.json', 156],
])
  for (const set of read(file).sets)
    for (const question of set.sections.mendengar ?? []) {
      for (const { who, jp } of question.audio ?? [])
        if (who === 'guide') add(jp, false, pack)
        else addSpoken(jp, who, pack)
      if (question.spoken) for (const choice of question.choices) addSpoken(choice, 'me', pack)
    }
// Contoh soal JFT-Basic (paket 158): diputar lewat tombol paling banyak dua kali, tanpa versi pelan.
for (const section of [
  ...read('content/contoh-jft.json').sections,
  ...read('content/simulasi-jft.json').sets.flatMap((set) => set.sections),
])
  for (const question of section.questions)
    for (const { who, jp } of question.audio ?? [])
      if (who === 'guide') add(jp, false, 158)
      else addSpoken(jp, who, 158)
// Latihan soal mendengar N5, N4, dan N3 (paket 152, 153, dan 155): kalimat soal dengan suara soal pelajaran, versi biasa dan pelan karena
// bisa diulang dan diperlambat.
for (const [file, pack] of [
  ['content/latsol-n5.json', 152],
  ['content/latsol-n4.json', 153],
  ['content/latsol-n3.json', 155],
  ['content/latsol-n2.json', 157],
])
  for (const question of read(file).pools.mendengar)
    for (const { jp } of question.audio) [false, true].forEach((slow) => add(jp, slow, pack))
// Buku Paw (/dengar/): semua kata, contoh pola, dan baris dialog dari manifes cetak (biasa dan pelan).
for (const entry of read('src/domain/bukuPawManifest.json')) {
  const { city, pack } = pawCityAndPack(entry.number)
  for (const word of entry.vocab ?? [])
    [false, true].forEach((slow) => add(word.jp, slow, pack, true, city))
  for (const pattern of entry.patterns ?? [])
    for (const example of pattern.examples ?? [])
      [false, true].forEach((slow) => add(example.jp, slow, pack, true, city))
  for (const line of entry.dialog?.lines ?? [])
    [false, true].forEach((slow) => add(line.jp, slow, pack, true, city))
}
// Buku JFT (/dengar/jft-NN, paket 67 sampai 82): kata, contoh, dan ungkapan biasa dan pelan. Percakapan dan soal
// mendengar memakai suara kucingnya; versi pelan percakapan memakai suara soal pelajaran.
const JFT_BOOK_PACK = 66
for (const book of read('src/domain/bukuJftManifest.json')) {
  const pack = JFT_BOOK_PACK + book.number
  const line = ({ kana }) => [false, true].forEach((slow) => add(kana, slow, pack))
  for (const word of book.groups.flatMap((group) => group.words)) [word, word.example].forEach(line)
  book.phrases.forEach(line)
  for (const { who, kana } of book.dialog) {
    addSpoken(kana, who, pack)
    add(kana, true, pack)
  }
  for (const { who, kana } of book.listening.flatMap((question) => question.lines))
    if (who === 'guide') add(kana, false, pack)
    else addSpoken(kana, who, pack)
}
// Paket Kotoba N3 tematik (paket 350..399, ember 'kotoba-n3'): setiap kata dan contoh kalimat, biasa dan pelan.
const KOTOBA_N3_PACK = 350
if (existsSync('content/kotoba-n3.json')) {
  const kn3 = read('content/kotoba-n3.json')
  ;(kn3.themes ?? []).forEach((theme, index) => {
    const pack = KOTOBA_N3_PACK + index
    for (const word of theme.words ?? []) {
      const spokenWord = word.audioText ?? word.kana
      ;[false, true].forEach((slow) => add(spokenWord, slow, pack, false, 'osaka'))
      if (word.example?.kana) {
        ;[false, true].forEach((slow) => add(word.example.kana, slow, pack, false, 'osaka'))
      }
    }
  })
}
// Glosarium hanya untuk arti ketuk, jadi kata yang tidak muncul di tempat lain cukup masuk paket 1.
walk(
  read('content/glossary.json').filter((entry) => !entry.display),
  undefined,
  1,
  true,
)

const list = [...texts.values()].sort((a, b) => a.key.localeCompare(b.key, 'ja'))
writeFileSync('scripts/voice/texts.json', `${JSON.stringify(list, null, 1)}\n`)
const slow = list.filter((entry) => entry.slow).length
const spoken = list.filter((entry) => entry.speaker).length
const perPack = Object.entries(Object.groupBy(list, (entry) => entry.pack))
  .map(([pack, entries]) => `${pack}:${entries.length}`)
  .join(' ')
console.log(
  `${list.length} teks (${slow} versi pelan, ${spoken} suara kucing, per paket ${perPack}) → scripts/voice/texts.json`,
)
