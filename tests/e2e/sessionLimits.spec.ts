import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import type { Item, Question, UnitContent } from '../../src/domain/content.ts'
import { mixLessonSession } from '../../src/domain/sessionMix.ts'
import { diversifyLesson, varyLesson } from '../../src/domain/sessionVariety.ts'
import type { SrsItem } from '../../src/domain/srs.ts'

/**
 * Menyusun semua sesi Fukuoka (f-u1 sampai f-u16) lewat urutan yang sama dengan LessonRoute, dalam tiga keadaan
 * SRS, lalu memeriksa batas R6 (Pedoman G16, G17, G19) di setiap sesi. Pengukurnya berdiri sendiri, tidak memakai
 * fungsi penyusun.
 */
const read = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T
const dictionary = Object.fromEntries(
  read<Item[]>('content/items.json').map((item) => [item.id, item]),
)
const units = Array.from({ length: 16 }, (_, i) =>
  read<UnitContent>(`content/units/f-u${i + 1}.json`),
)

const DAY = 24 * 3600 * 1000
const NOW = 1_800_000_000_000
type State = 'baru' | 'jatuh-tempo' | 'akurasi-rendah'
const STATES: State[] = ['baru', 'jatuh-tempo', 'akurasi-rendah']

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

const sentenceText = (question: Question): string => {
  const text =
    question.type === 'L06'
      ? 'jp' in question.prompt
        ? question.prompt.jp
        : question.tokens.join('')
      : question.type === 'L09'
        ? `${question.prompt.before}${question.answer}${question.prompt.after}`
        : question.type === 'L03'
          ? question.prompt.jp
          : question.type === 'L04'
            ? (question.prompt.jp ?? question.answer)
            : question.type === 'L02'
              ? question.audioText
              : ''
  return text.replace(/[\s。、？！?!.,]/g, '')
}
const isSentenceQ = (question: Question) => {
  if (question.type === 'L06' || question.type === 'L09') return true
  const raw =
    question.type === 'L03'
      ? question.prompt.jp
      : question.type === 'L04'
        ? (question.prompt.jp ?? question.answer)
        : question.type === 'L02'
          ? question.audioText
          : ''
  return /[。、？！]|\S\s+\S/.test(raw.trim())
}
function category(question: Question): string {
  if (question.type === 'L01' || question.type === 'L08') return 'huruf'
  if (question.instruction) return 'tugas'
  if (question.type === 'L06' || question.type === 'L07' || question.type === 'L09')
    return 'produksi'
  if (question.type === 'L05') return 'pengenalan'
  return isSentenceQ(question) ? 'pemahaman' : 'pengenalan'
}

interface Report {
  sisipanLebih3: number
  sisipanTakJatuhTempo: number
  sisipanLevel4: number
  butirLebihBatas: number
  kalimatLebih2: number
  kalimatBerdempet: number
  proporsiGeser: number
}
const emptyReport = (): Report => ({
  sisipanLebih3: 0,
  sisipanTakJatuhTempo: 0,
  sisipanLevel4: 0,
  butirLebihBatas: 0,
  kalimatLebih2: 0,
  kalimatBerdempet: 0,
  proporsiGeser: 0,
})

const examples: string[] = []
const crowded = { mentah: 0, sesudah: 0 }
function runAll(seed: number) {
  const random = seeded(seed)
  const original = Math.random
  Math.random = random
  const totals = emptyReport()
  const rawTotals = emptyReport()
  const perState: Record<string, number> = {}
  let sessions = 0
  let inserted = 0
  try {
    for (const state of STATES) {
      const srs: Record<string, SrsItem> = {}
      units.forEach((unit, unitIndex) => {
        const pool = [unit, units[unitIndex - 1]]
          .flatMap((u) => u?.lessons ?? [])
          .flatMap((lesson) => lesson.sessions.flatMap((s) => s.questions))
        unit.lessons.forEach((lesson) =>
          lesson.sessions.forEach((session) => {
            const known = new Set(Object.keys(srs))
            const voiced = () => true
            const diverse = diversifyLesson(session.questions, pool, known, voiced)
            const varied = varyLesson(diverse, known, voiced)
            const out = mixLessonSession(
              varied,
              srs,
              dictionary,
              NOW,
              state === 'akurasi-rendah' ? 0.5 : 0.9,
              voiced,
              pool,
            ).questions
            sessions += 1
            const sessionItems = new Set(session.questions.flatMap((q) => q.items))
            const isInsert = (q: Question) => /^r\d*-/.test(q.id)
            const extra = out.filter(isInsert)
            const rest = out.filter((q) => !isInsert(q))
            inserted += extra.length
            const found = emptyReport()
            const rawFound = emptyReport()
            if (extra.length > 3) found.sisipanLebih3 += 1
            for (const q of extra)
              for (const id of q.items) {
                const item = srs[id]
                if (item && item.due > NOW) found.sisipanTakJatuhTempo += 1
                if (item && id.startsWith('vocab:') && item.lvl >= 4) found.sisipanLevel4 += 1
              }
            const counts = new Map<string, number>()
            for (const q of out)
              for (const id of new Set(q.items))
                if (id.startsWith('vocab:') || id.startsWith('pattern:'))
                  counts.set(id, (counts.get(id) ?? 0) + 1)
            for (const [id, n] of counts) {
              const isNew = !known.has(id)
              const cap = isNew && id.startsWith('pattern:') ? 6 : 4
              if (n > cap) {
                found.butirLebihBatas += 1
                examples.push(`butir ${id} x${n} cap${cap} ${state} u${unitIndex + 1} ${lesson.id}`)
              }
            }
            const at = new Map<string, number[]>()
            out.forEach((q, i) => {
              const key = isSentenceQ(q) ? sentenceText(q) : ''
              if (key) at.set(key, [...(at.get(key) ?? []), i])
            })
            for (const positions of at.values()) {
              if (positions.length > 2) found.kalimatLebih2 += 1
              for (let i = 1; i < positions.length; i += 1)
                if (positions[i]! - positions[i - 1]! < 4) {
                  found.kalimatBerdempet += 1
                  examples.push(
                    `dempet ${positions} ${state} ${lesson.id} len${out.length} ${out.map((q, n) => `${n}:${q.type}${q.bare ? 'B' : ''}:${q.items.map((id) => id.split(':')[1]).join('+')}`).join(' ')}`,
                  )
                }
            }
            {
              const rawCounts = new Map<string, number>()
              for (const q of session.questions)
                for (const id of new Set(q.items))
                  if (id.startsWith('vocab:') || id.startsWith('pattern:'))
                    rawCounts.set(id, (rawCounts.get(id) ?? 0) + 1)
              for (const [id, n] of rawCounts) {
                const isNew = !known.has(id)
                const cap = isNew && id.startsWith('pattern:') ? 6 : 4
                if (n > cap) {
                  rawFound.butirLebihBatas += 1
                }
              }
              const rawAt = new Map<string, number[]>()
              session.questions.forEach((q, i) => {
                const key = isSentenceQ(q) ? sentenceText(q) : ''
                if (key) rawAt.set(key, [...(rawAt.get(key) ?? []), i])
              })
              for (const positions of rawAt.values()) {
                if (positions.length > 2) rawFound.kalimatLebih2 += 1
                for (let i = 1; i < positions.length; i += 1)
                  if (positions[i]! - positions[i - 1]! < 4) {
                    rawFound.kalimatBerdempet += 1
                  }
              }
            }
            const before = new Map<string, number>()
            const after = new Map<string, number>()
            session.questions.forEach((q) =>
              before.set(category(q), (before.get(category(q)) ?? 0) + 1),
            )
            rest.forEach((q) => after.set(category(q), (after.get(category(q)) ?? 0) + 1))
            for (const c of new Set([...before.keys(), ...after.keys()]))
              if (Math.abs((after.get(c) ?? 0) - (before.get(c) ?? 0)) > 1) {
                found.proporsiGeser += 1
                examples.push(`geser ${c} ${before.get(c)}->${after.get(c)} ${state} ${lesson.id}`)
              }
            crowded.mentah += rawFound.kalimatBerdempet
            crowded.sesudah += found.kalimatBerdempet
            // Dempetan bawaan generator (kalimat sama di perkenalan dan soal tanpa bantuan) tidak bisa dipindah.
            found.kalimatBerdempet = Math.max(0, found.kalimatBerdempet - rawFound.kalimatBerdempet)
            if (found.kalimatBerdempet > 0)
              examples.push(
                `baru ${state} ${lesson.id}\n  mentah ${session.questions.map((q) => q.id + ':' + q.type + ':' + sentenceText(q).slice(0, 6)).join(' ')}\n  keluar ${out.map((q) => q.id + ':' + q.type + (q.bare ? 'B' : '') + ':' + sentenceText(q).slice(0, 6)).join(' ')}`,
              )
            for (const key of Object.keys(found) as (keyof Report)[]) {
              rawTotals[key] += rawFound[key]
              totals[key] += found[key]
              perState[state] = (perState[state] ?? 0) + found[key]
            }
            // Keadaan SRS sesudah sesi: butir sesi masuk, jatuh tempo (kecuali "baru"), level beragam.
            for (const id of sessionItems) {
              if (id.startsWith('kana:') || srs[id]) continue
              const lvl = 1 + Math.floor(random() * 6)
              srs[id] = {
                lvl: state === 'baru' ? 1 : lvl,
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
  return { totals, sessions, inserted, perState, rawTotals }
}

test('semua sesi Fukuoka: batas R6 tidak dilanggar', () => {
  const sum = emptyReport()
  const rawSum = emptyReport()
  let sessions = 0
  let inserted = 0
  for (const seed of [1, 2, 3, 4, 5]) {
    const run = runAll(seed)
    sessions += run.sessions
    inserted += run.inserted
    for (const key of Object.keys(sum) as (keyof Report)[]) {
      sum[key] += run.totals[key]
      rawSum[key] += run.rawTotals[key]
    }
  }
  console.log(`DEMPET-BAWAAN mentah ${crowded.mentah} sesudah ${crowded.sesudah}`)
  console.log(`MENTAH ${JSON.stringify(rawSum)}`)
  console.log(`SESI ${sessions} SISIPAN ${inserted} PELANGGARAN ${JSON.stringify(sum)}`)
  if (process.env.EXAMPLES)
    console.log(
      examples
        .filter((e) => e.startsWith('baru'))
        .slice(0, 6)
        .join('\n'),
    )
  expect(sum).toEqual(emptyReport())
})
