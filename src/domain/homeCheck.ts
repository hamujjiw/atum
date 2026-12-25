/**
 * Belajar di rumah (docs/arsip/Rancangan_Belajar_di_Rumah_atum.md): pengguna belajar sendiri, lalu membuktikannya lewat tes
 * singkat bermode ujian per Paw. Paw yang lolos tercatat selesai di peta dan butirnya masuk SRS; yang belum lolos
 * bisa dites lagi besok.
 */
import { cityOfStage, HIDDEN_CITIES } from './city'
import type { Course } from './content'
import type { ExamQuestion } from './examMode'
import { pawEvidence } from './paw01'
import { allMapPaws, pawCityOf, PAWS_PER_STAGE, type PawMapCity } from './pawMap'
import type { ProgressDoc } from './progressModel'

/** Unit progres hasil tes rumah satu Paw: `rumah:paw-07`. */
export const homeUnit = (pawId: string) => `rumah:${pawId}`

/** Paw yang selesai lewat tes Belajar di rumah (label "Lolos dari rumah" di telapaknya di peta). */
export const passedFromHome = (progress: ProgressDoc, pawId: string) =>
  progress.units[homeUnit(pawId)]?.status === 'completed'
/** Lolos kalau salah (termasuk dilewati) paling banyak satu (keputusan pilot 3 Desember 2026). */
export const HOME_MAX_WRONG = 1
/** Paw yang belum lolos bisa dites lagi sehari kemudian. */
export const HOME_RETRY_MS = 24 * 60 * 60 * 1000

export type HomeLevel = 'N5' | 'N4'
export const HOME_LEVELS: readonly HomeLevel[] = ['N5', 'N4']

export const pawNumberOf = (pawId: string) => Number(pawId.replace('paw-', ''))

/** Paw satu level: Paw peta dari kota-kota level itu yang tidak tersembunyi, dibaca dari tahap kurikulum. */
export function homePaws(course: Course, level: HomeLevel) {
  const cities = new Set(
    course.stages
      .filter((stage) => stage.level === level)
      .map((stage) => cityOfStage(course, stage))
      .filter((city) => !HIDDEN_CITIES.includes(city)),
  )
  return allMapPaws.filter((paw) => cities.has(pawCityOf(paw.id) ?? ''))
}

/** Rentang nomor Paw satu level (misalnya 1 sampai 36), atau null kalau level itu belum punya Paw. */
export function homeLevelRange(course: Course, level: HomeLevel) {
  const numbers = homePaws(course, level).map((paw) => pawNumberOf(paw.id))
  return numbers.length ? { first: Math.min(...numbers), last: Math.max(...numbers) } : null
}

/** Status satu Paw di daftar centang: sudah lewat app, lolos dari rumah, menunggu besok, atau bisa dites. */
export type HomePawState = 'app' | 'home' | 'wait' | 'open'

export function homePawState(progress: ProgressDoc, pawId: string, now: number): HomePawState {
  const unit = progress.units[homeUnit(pawId)]
  if (unit?.status === 'completed') return 'home'
  if (pawEvidence(progress, 'palm', pawId)) return 'app'
  const last = unit?.attempts?.at(-1)
  if (last && !last.passed && now - last.at < HOME_RETRY_MS) return 'wait'
  return 'open'
}

/** N4 terbuka setelah semua Paw N5 tuntas (lewat app atau dari rumah); admin membuka semua. */
export function homeLevelOpen(
  course: Course,
  progress: ProgressDoc,
  level: HomeLevel,
  now: number,
  admin: boolean,
) {
  if (admin || level === 'N5') return true
  return homePaws(course, 'N5').every((paw) => {
    const state = homePawState(progress, paw.id, now)
    return state === 'app' || state === 'home'
  })
}

/** Kelompok daftar centang: kota lalu tahap (tiap `PAWS_PER_STAGE` Paw), mengikuti daftar isi buku. */
export function homeGroups(course: Course, level: HomeLevel) {
  const groups: { city: PawMapCity; stage: number; paws: string[] }[] = []
  const cityStart = new Map<PawMapCity, number>()
  for (const paw of homePaws(course, level)) {
    const city = pawCityOf(paw.id)
    if (!city) continue
    if (!cityStart.has(city)) cityStart.set(city, pawNumberOf(paw.id))
    const stage = Math.floor((pawNumberOf(paw.id) - cityStart.get(city)!) / PAWS_PER_STAGE) + 1
    const last = groups.at(-1)
    if (last && last.city === city && last.stage === stage) last.paws.push(paw.id)
    else groups.push({ city, stage, paws: [paw.id] })
  }
  return groups
}

/** Hasil per Paw: benar per Paw dari soal yang mengujinya, lolos kalau salah paling banyak satu. */
export function homeVerdicts(results: { question: ExamQuestion; correct: boolean }[]) {
  const byPaw = new Map<number, { total: number; correct: number }>()
  for (const { question, correct } of results) {
    const paw = question.paws[0]
    if (paw === undefined) continue
    const entry = byPaw.get(paw) ?? { total: 0, correct: 0 }
    entry.total += 1
    if (correct) entry.correct += 1
    byPaw.set(paw, entry)
  }
  return [...byPaw.entries()].map(([paw, { total, correct }]) => ({
    pawId: `paw-${String(paw).padStart(2, '0')}`,
    total,
    correct,
    passed: total - correct <= HOME_MAX_WRONG,
  }))
}
