import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import type { Item, UnitContent } from '../../src/domain/content.ts'
import { mixLessonSession } from '../../src/domain/sessionMix.ts'
import { diversifyLesson, varyLesson } from '../../src/domain/sessionVariety.ts'
import type { SrsItem } from '../../src/domain/srs.ts'

/**
 * Invarian pengenalan: penyusun sesi tidak boleh memindahkan soal yang pertama kali mengenalkan sebuah butir
 * (kartu huruf, kenalan kata, penjelasan pola). Untuk 128 sesi Fukuoka dalam beberapa keadaan SRS dan seed, urutan
 * hasil dibandingkan dengan urutan generator: tiap butir yang belum dikenal harus tetap dikenalkan oleh soal yang
 * sama, di posisi yang sama relatif terhadap soal lain yang bertahan, dan tidak ada soal yang memakainya lebih dulu.
 */
const read = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T
const dictionary = Object.fromEntries(
  read<Item[]>('content/items.json').map((item) => [item.id, item]),
)
const units = Array.from({ length: 16 }, (_, i) =>
  read<UnitContent>(`content/units/f-u${i + 1}.json`),
)
// Semua unit semua kota yang aktif, urut kurikulum.
const allUnits = read<{ stages: { units: { id: string }[] }[] }>('content/stages.json')
  .stages.flatMap((stage) => stage.units)
  .map((unit) => read<UnitContent>(`content/units/${unit.id}.json`))
const introMap = read<{ newLessons: Record<string, string[]> }>(
  'content/migrations/fukuoka-v10.json',
).newLessons

const DAY = 24 * 3600 * 1000
const NOW = 1_800_000_000_000
type State = 'baru' | 'jatuh-tempo' | 'akurasi-rendah' | 'migrasi'
const STATES: State[] = ['baru', 'jatuh-tempo', 'akurasi-rendah', 'migrasi']

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

interface Found {
  sessions: number
  /** Sesi yang menaruh soal huruf atau kanji baru sesudah soal lain. */
  hurufTengah: number
  hurufContoh: string[]
  pelanggaran: number
  kana: number
  contoh: string[]
}

function sweep(seed: number, units: UnitContent[]): Found {
  const random = seeded(seed)
  const original = Math.random
  Math.random = random
  const found: Found = {
    sessions: 0,
    hurufTengah: 0,
    hurufContoh: [],
    pelanggaran: 0,
    kana: 0,
    contoh: [],
  }
  // Huruf dan kanji yang sudah dikenalkan sesi sebelumnya (urut kurikulum).
  const introduced = new Set<string>()
  try {
    for (const state of STATES) {
      const srs: Record<string, SrsItem> = {}
      // Pengguna migrasi: hafalan sudah berisi semua butir kosakata dan pola dari kurikulum lama.
      if (state === 'migrasi')
        for (const id of Object.keys(dictionary))
          if (id.startsWith('vocab:') || id.startsWith('pattern:'))
            srs[id] = { lvl: 3, due: NOW - DAY, ok: 3, ng: 0, last: NOW - 3 * DAY }
      units.forEach((unit, unitIndex) => {
        const pool = [unit, units[unitIndex - 1]]
          .flatMap((u) => u?.lessons ?? [])
          .flatMap((lesson) => lesson.sessions.flatMap((s) => s.questions))
        unit.lessons.forEach((lesson) =>
          lesson.sessions.forEach((session, sessionIndex) => {
            // Sama dengan LessonRoute: butir kenalan pelajaran yang belum dimainkan dianggap baru.
            const fresh = new Set(
              state === 'migrasi'
                ? (introMap[lesson.id] ?? []).filter(
                    (id) =>
                      session.questions.some((q) => q.items.includes(id)) &&
                      !lesson.sessions
                        .slice(0, sessionIndex)
                        .some((s) => s.questions.some((q) => q.items.includes(id))),
                  )
                : [],
            )
            const srsNow = Object.fromEntries(Object.entries(srs).filter(([id]) => !fresh.has(id)))
            const known = new Set(Object.keys(srsNow))
            const voiced = () => true
            const diverse = diversifyLesson(session.questions, pool, known, voiced)
            const varied = varyLesson(diverse, known, voiced)
            const out = mixLessonSession(
              varied,
              srsNow,
              dictionary,
              NOW,
              state === 'akurasi-rendah' ? 0.5 : 0.9,
              voiced,
              pool,
            ).questions
            found.sessions += 1
            let afterOther = false
            let broken = false
            for (const q of out) {
              const fresh = q.items.filter(
                (id) => (id.startsWith('kana:') || id.startsWith('kanji:')) && !introduced.has(id),
              )
              if (fresh.length && afterOther) broken = true
              if (!fresh.length) afterOther = true
            }
            if (broken) {
              found.hurufTengah += 1
              if (found.hurufContoh.length < 6)
                found.hurufContoh.push(
                  `${state} ${lesson.id}#${sessionIndex + 1}: ${out.map((x) => x.items[0]).join(' ')}`,
                )
            }
            for (const q of session.questions)
              for (const id of q.items)
                if (id.startsWith('kana:') || id.startsWith('kanji:')) introduced.add(id)
            const generator = session.questions
            const kept = new Set(out.map((q) => q.id))
            const sharedGen = generator.filter((q) => kept.has(q.id))
            const sharedGenIds = new Set(sharedGen.map((q) => q.id))
            const sharedOut = out.filter((q) => sharedGenIds.has(q.id))
            const seen = new Set<string>()
            for (const q of generator)
              for (const id of q.items) {
                if (known.has(id) || seen.has(id)) continue
                seen.add(id)
                // q adalah soal pengenalan id di urutan generator.
                const firstOut = out.find((o) => o.items.includes(id))
                const gen = sharedGen.findIndex((s) => s.id === q.id)
                const res = sharedOut.findIndex((s) => s.id === q.id)
                const moved = firstOut?.id !== q.id || (kept.has(q.id) && gen !== res)
                if (moved) {
                  found.pelanggaran += 1
                  if (id.startsWith('kana:')) found.kana += 1
                  if (found.contoh.length < 12)
                    found.contoh.push(
                      `${state} ${lesson.id}#${sessionIndex + 1} ${id}: generator ${generator.map((x) => x.id).join(',')} | keluar ${out.map((x) => x.id).join(',')}`,
                    )
                }
              }
            for (const q of generator)
              for (const id of q.items) {
                if (id.startsWith('kana:') || srs[id] || state === 'migrasi') continue
                srs[id] = {
                  lvl: 1 + Math.floor(random() * 6),
                  due: state === 'baru' ? NOW + DAY : NOW - DAY,
                  ok: 3,
                  ng: state === 'akurasi-rendah' ? 1 + Math.floor(random() * 4) : 0,
                  last: NOW - 3 * DAY,
                }
              }
          }),
        )
      })
    }
  } finally {
    Math.random = original
  }
  return found
}

test('semua sesi Fukuoka: pengenalan butir tidak berpindah dari urutan generator', () => {
  const total: Found = {
    sessions: 0,
    hurufTengah: 0,
    hurufContoh: [],
    pelanggaran: 0,
    kana: 0,
    contoh: [],
  }
  for (const seed of [1, 2, 3, 4, 5]) {
    const found = sweep(seed, units)
    total.sessions += found.sessions
    total.pelanggaran += found.pelanggaran
    total.kana += found.kana
    total.contoh.push(...found.contoh)
  }
  console.log(
    `sesi ${total.sessions}, pelanggaran pengenalan ${total.pelanggaran} (huruf ${total.kana})\n${total.contoh.slice(0, 6).join('\n')}`,
  )
  expect(total.pelanggaran).toBe(0)
})

test('semua sesi semua kota: huruf dan kanji baru selalu di awal sesi', () => {
  let sessions = 0
  let tengah = 0
  const contoh: string[] = []
  for (const seed of [1, 2, 3, 4, 5]) {
    const found = sweep(seed, allUnits)
    sessions += found.sessions
    tengah += found.hurufTengah
    contoh.push(...found.hurufContoh)
  }
  console.log(
    `sesi ${sessions}, huruf/kanji baru sesudah soal lain: ${tengah}\n${contoh.slice(0, 6).join('\n')}`,
  )
  expect(tengah).toBe(0)
})
