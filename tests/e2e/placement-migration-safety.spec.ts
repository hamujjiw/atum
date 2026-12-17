import { t as idStrings } from '../../src/strings/id.ts'
import { t as enStrings } from '../../src/strings/en.ts'
import { expect, test } from './base.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import placementJson from '../../content/placement.json' with { type: 'json' }
import lettersJson from '../../content/letters.json' with { type: 'json' }
import itemsJson from '../../content/items.json' with { type: 'json' }
import v13MigrationJson from '../../content/migrations/n5-24paw-v13.json' with { type: 'json' }
import { openCities, inShop, catalogEntry } from '../../src/domain/closet.ts'
import type { Course, ExamContent, Item } from '../../src/domain/content.ts'
import { placementCostumes } from '../../src/domain/costume.ts'
import { buildCourseView } from '../../src/domain/courseView.ts'
import { kanjiLibrary } from '../../src/domain/kanjiShelves.ts'
import { unlockedLetters, type LetterScript } from '../../src/domain/letters.ts'
import { levelExamOf } from '../../src/domain/levelExam.ts'
import { migrateN524Paw, type V13MigrationTable } from '../../src/domain/migrateV13.ts'
import {
  coursePaw,
  coursePawReady,
  hiroshimaPawCourse,
  okayamaPawCourse,
} from '../../src/domain/pawCourse.ts'
import {
  allMapPaws,
  buildPawMap,
  fukuokaPaws,
  HIROSHIMA_CITY_STAGE,
  HIROSHIMA_PAW_STAGES,
  HIROSHIMA_STAGE_ID_BASE,
  hiroshimaPaws,
  hiroshimaStageExams,
  isPawId,
  isPawStageId,
  mapPaws,
  markPawsCompleted,
  nextIncompletePawId,
  OKAYAMA_CITY_STAGE,
  OKAYAMA_PAW_STAGES,
  OKAYAMA_STAGE_ID_BASE,
  okayamaPaws,
  okayamaStageExams,
  PAW_HIROSHIMA_EXAM,
  PAW_MAP_CITIES,
  PAW_MAP_CITY,
  PAW_OKAYAMA_EXAM,
  PAW_STAGE_ID_BASE,
  PAW_STAGES,
  pawItemIds,
  pawStageExamId,
  pawStageExams,
} from '../../src/domain/pawMap.ts'
import { pawPlacementRanks, resolvePlacementOutcome } from '../../src/domain/placement.ts'
import { CURRICULUM_VERSION, emptyProgress } from '../../src/domain/progressModel.ts'
import {
  canSkipTo,
  skippedStagesFrom,
  stageSkipExamId,
  stageSkipQuestions,
} from '../../src/domain/stageSkip.ts'
import { resolveSafeStartUnit, sanitizeAppState } from '../../src/domain/stateSafety.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { initialState, migrate } from '../../src/services/local/store.ts'
import type { AppState } from '../../src/services/types.ts'

const course = stagesJson as unknown as Course
const NOW = 1_800_000_000_000
const fukuokaUnits = course.stages
  .filter((stage) => stage.city === PAW_MAP_CITY)
  .flatMap((stage) => stage.units.map((unit) => unit.id))
const allUnitOrder = course.stages.flatMap((stage) => stage.units.map((unit) => unit.id))
const validUnitIds = new Set(allUnitOrder)

const pawLabels = {
  paw: () => '',
  step: () => '',
  stage: Array.from({ length: PAW_STAGES }, (_, i) => `Tahap ${i + 1}`),
  exam: 'Ujian Fukuoka',
}

test('T31a placement: pemetaan hasil Fukuoka ke jalur 18 Paw baru dan kota 2+ tetap konsisten', () => {
  // 9 tahap x 2 Paw dihitung dinamis dari mapPaws
  const ranks = pawPlacementRanks()
  expect(ranks).toHaveLength(PAW_STAGES)
  expect(ranks.flatMap((stage) => stage.units)).toEqual(mapPaws.map((paw) => paw.id))

  // Mulai dari awal Fukuoka -> paw-01 tanpa Paw dilewati
  const beginner = resolvePlacementOutcome({
    startUnitId: 'f-u1',
    startCity: 'fukuoka',
    fukuokaUnitOrder: fukuokaUnits,
    allUnitOrder,
  })
  expect(beginner.startUnit).toBe('paw-01')
  expect(beginner.skippedUnitIds).toEqual([])
  expect(beginner.arrivePath).toBe('/pelajaran/paw-01')
  expect(placementCostumes(course, beginner.startUnit)).toEqual([])

  // Lulus beberapa tahap Fukuoka -> dipetakan ke Paw valid, Paw sebelumnya dilewati, Samurai terbuka
  const midFukuoka = resolvePlacementOutcome({
    startUnitId: 'f-u5',
    startCity: 'fukuoka',
    fukuokaUnitOrder: fukuokaUnits,
    allUnitOrder,
  })
  expect(isPawId(midFukuoka.startUnit)).toBe(true)
  expect(midFukuoka.skippedUnitIds).toContain('paw-01')
  expect(midFukuoka.skippedUnitIds).toContain('paw-02')
  expect(midFukuoka.skippedUnitIds).not.toContain(midFukuoka.startUnit)
  expect(midFukuoka.arrivePath).toBe(`/pelajaran/${midFukuoka.startUnit}`)
  expect(placementCostumes(course, midFukuoka.startUnit)).toEqual(['samurai'])

  // Lolos ke Hiroshima -> dipetakan ke Paw Hiroshima (paw-25..paw-48), semua 24 Paw Fukuoka + Paw Hiroshima sebelumnya dilewati, Samurai tetap didapat
  const hiroshima = resolvePlacementOutcome({
    startUnitId: 'h-u9',
    startCity: 'hiroshima',
    fukuokaUnitOrder: fukuokaUnits,
    allUnitOrder,
  })
  expect(hiroshima.startUnit).toBe('paw-36')
  for (const paw of mapPaws) expect(hiroshima.skippedUnitIds).toContain(paw.id)
  expect(hiroshima.skippedUnitIds).toContain('paw-25')
  expect(hiroshima.skippedUnitIds).toContain('paw-35')
  expect(hiroshima.skippedUnitIds).not.toContain('paw-36')
  expect(hiroshima.skippedUnitIds).toContain('h-u1')
  expect(hiroshima.skippedUnitIds).toContain('h-u8')
  expect(hiroshima.skippedUnitIds).not.toContain('h-u9')
  expect(hiroshima.arrivePath).toBe('/pelajaran/paw-36')
  expect(placementCostumes(course, hiroshima.startUnit)).toEqual(['samurai'])

  // Lolos ke Okayama -> dipetakan ke Paw Okayama (paw-49), semua 48 Paw Fukuoka + Hiroshima ditandai dilewati
  const okayama = resolvePlacementOutcome({
    startUnitId: 'k2-u1',
    startCity: 'okayama',
    fukuokaUnitOrder: fukuokaUnits,
    allUnitOrder,
  })
  expect(okayama.startUnit).toBe('paw-49')
  for (const paw of [...fukuokaPaws, ...hiroshimaPaws])
    expect(okayama.skippedUnitIds).toContain(paw.id)
  expect(okayama.skippedUnitIds).not.toContain('paw-49')
  expect(okayama.arrivePath).toBe('/pelajaran/paw-49')

  // Semua pos placement.json hanya merujuk stage & unit yang valid di stages.json
  const stageIds = new Set(course.stages.map((stage) => stage.id))
  for (const group of placementJson.kosakata) {
    expect(stageIds.has(group.stage)).toBe(true)
    expect(validUnitIds.has(group.unit)).toBe(true)
    expect(group.questions.length).toBeGreaterThan(0)
  }
})

test('T31b stage skip: jalur 18 Paw Fukuoka dan kota 2 mendukung lompat tahap secara dinamis', () => {
  const pawStages = buildPawMap(emptyProgress(), pawLabels)
  expect(pawStages).toHaveLength(PAW_STAGES)
  // Tahap 1 terbuka -> tidak bisa dilompati; Tahap 2..9 terkunci -> bisa dilompati
  expect(canSkipTo(pawStages[0]!)).toBe(false)
  for (let i = 1; i < pawStages.length; i += 1) {
    expect(canSkipTo(pawStages[i]!)).toBe(true)
    expect(isPawStageId(pawStages[i]!.meta.id)).toBe(true)
  }

  // Lompat ke Tahap 4 Paw (1004) melewati Tahap 1..3 (Paw 01..06)
  const targetStageId = PAW_STAGE_ID_BASE + 4
  const skipped = skippedStagesFrom(pawStages, targetStageId)
  expect(skipped.map((stage) => stage.meta.number)).toEqual([1, 2, 3])
  const skippedPawIds = skipped.flatMap((stage) => stage.units.map((unit) => unit.meta.id))
  expect(skippedPawIds).toEqual(['paw-01', 'paw-02', 'paw-03', 'paw-04', 'paw-05', 'paw-06'])

  // Exam id diambil dinamis dari pawStageExams
  expect(skipped.map((stage) => stageSkipExamId(stage))).toEqual([
    pawStageExams[0]!.id,
    pawStageExams[1]!.id,
    pawStageExams[2]!.id,
  ])
  expect(pawStageExamId(PAW_STAGE_ID_BASE + 1)).toBe('paw-tahap-1-ujian')
  expect(pawStageExamId(PAW_STAGE_ID_BASE + PAW_STAGES + 1)).toBeNull()

  // Menandai Paw yang dilewati selesai langsung membuka Paw 07 di peta
  const completedLessons = markPawsCompleted({}, skippedPawIds, NOW)
  const progressAfter = { ...emptyProgress(), lessons: completedLessons }
  expect(nextIncompletePawId(progressAfter)).toBe('paw-07')
  const updatedStages = buildPawMap(progressAfter, pawLabels)
  expect(updatedStages[3]!.units[0]!.meta.id).toBe('paw-07')
  expect(updatedStages[3]!.units[0]!.status).toBe('current')
  expect(canSkipTo(updatedStages[3]!)).toBe(false)
  expect(pawItemIds(skippedPawIds).length).toBeGreaterThan(0)

  // Stage skip question generator aman untuk ujian campuran/tanpa soal bare/kosong
  const fakeExams: ExamContent[] = [
    { id: 'empty', passScore: 0.8, questions: [] },
    {
      id: 'paw-tahap-1-ujian',
      passScore: 0.8,
      questions: Array.from({ length: 8 }, (_, i) => ({
        id: `q${i}`,
        type: 'L03' as const,
        prompt: { jp: `テスト${i}` },
        choices: ['a', 'b'],
        answer: 'a',
        items: ['vocab:paw-01:self'],
        ...(i >= 6 ? { bare: true } : {}),
      })),
    },
    {
      id: 'paw-tahap-2-ujian',
      passScore: 0.8,
      questions: Array.from({ length: 6 }, (_, i) => ({
        id: `q${i}`,
        type: 'L03' as const,
        prompt: { jp: `テスト2-${i}` },
        choices: ['a', 'b'],
        answer: 'a',
        items: ['vocab:paw-03:book'],
      })),
    },
  ]
  const questions = stageSkipQuestions(fakeExams, () => 0.25)
  expect(questions.length).toBeGreaterThan(0)
  expect(questions.every((q) => q.id.includes(':'))).toBe(true)
  expect(stageSkipQuestions([], () => 0.5)).toEqual([])

  // Kota 2 (Hiroshima) tetap berfungsi penuh dengan skippedStagesFrom (terbuka lewat tiket + kana siap, atau tamat semua 18 Paw)
  const hiroshimaView = buildCourseView(
    course,
    {
      ...emptyProgress(),
      units: { 'tiket-hiroshima': { status: 'completed' } },
    },
    true,
  )
  const hStages = hiroshimaView.stages.filter((stage) => stage.city === 'hiroshima')
  expect(canSkipTo(hStages[0]!)).toBe(false)
  expect(canSkipTo(hStages[2]!)).toBe(true)
  expect(skippedStagesFrom(hStages, hStages[2]!.meta.id).map((s) => s.meta.number)).toEqual([1, 2])

  // Tamat 18 Paw Fukuoka juga langsung membuka gerbang kana tahap pertama Hiroshima
  const allPawsDoneView = buildCourseView(course, {
    ...emptyProgress(),
    lessons: markPawsCompleted(
      {},
      mapPaws.map((paw) => paw.id),
      NOW,
    ),
  })
  const hStagesFromPaws = allPawsDoneView.stages.filter((stage) => stage.city === 'hiroshima')
  expect(canSkipTo(hStagesFromPaws[0]!)).toBe(false)
  expect(canSkipTo(hStagesFromPaws[1]!)).toBe(true)
})

test('T32 safety & migrasi: state legacy/korup/Supabase lama aman, non-destruktif, dan idempoten', () => {
  const baseUser = newUser(NOW - 10_000)
  const dirtyState = {
    ...initialState(),
    user: {
      ...baseUser,
      contentVersion: CURRICULUM_VERSION,
      stats: {
        xpTotal: 1450,
        lessonsCompleted: 23,
        streakCurrent: 9,
        streakLongest: 14,
        lastGoalDate: '2026-11-25',
        timezone: 'Asia/Jakarta',
      },
      closet: {
        ...baseUser.closet!,
        earned: 320,
        owned: {
          samurai: { at: NOW - 5000, price: 0, from: 'placement' as const },
          ['kostum-orphan-lama' as never]: { at: NOW - 5000, price: 100, from: 'shop' as const },
        },
        wear: 'kostum-orphan-lama' as never,
      },
      onboarding: {
        reason: 'kerja' as const,
        dailyGoal: 2 as const,
        kana: 'both' as const,
        startUnit: 'k1-u99-deleted',
        completedAt: NOW - 9000,
      },
      settings: {
        ...baseUser.settings,
        city: 'kota-hilang',
        arrivals: ['fukuoka', 'kota-hilang', 'kobe'],
      },
      badges: {
        'langkah-pertama': NOW - 8000,
        ['lencana-pensiun' as never]: NOW - 7000,
        'streak-7': Number.NaN,
      },
      history: [] as unknown as Record<string, never>,
    },
    progress: {
      lessons: {
        'paw-01:one': {
          completedAt: NOW - 3000,
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 3,
        },
        'paw-01:palm': {
          completedAt: NOW - 2000,
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 1,
        },
        ['rusak-null' as never]: null as never,
      },
      units: {
        'f-u1': { status: 'completed' as const },
        ['unit-rusak' as never]: { status: 'unknown' } as never,
      },
      placement: { result: 'legacy-unit-999', takenAt: NOW - 8000 },
      guestLessonUsed: true,
    },
    srs: {
      items: {
        'vocab:paw-01:self': { lvl: 3, due: NOW + 1000, ok: 5, ng: 1, last: NOW - 1000 },
        'vocab:orphan-lama': { lvl: 2, due: NOW, ok: 2, ng: 0, last: NOW - 2000 },
        'vocab:korup': null as never,
        'vocab:nan': { lvl: Number.NaN, due: Number.NaN, ok: -3, ng: 1, last: NOW } as never,
      },
      words: null as never,
    },
  } as unknown as AppState

  const migrated = migrate(dirtyState, NOW)

  // Progres valid tetap utuh (XP, streak, Koban, kostum valid, Paw selesai, lencana valid)
  expect(migrated.user?.stats.xpTotal).toBe(1450)
  expect(migrated.user?.stats.streakCurrent).toBe(9)
  expect(migrated.user?.stats.streakLongest).toBe(14)
  expect(migrated.user?.closet?.earned).toBe(320)
  expect(migrated.user?.closet?.owned.samurai).toBeDefined()
  expect(migrated.user?.badges['langkah-pertama']).toBe(NOW - 8000)
  expect(migrated.progress.lessons['paw-01:palm']?.completedAt).toBe(NOW - 2000)
  expect(migrated.srs.items['vocab:paw-01:self']?.lvl).toBe(3)
  expect(migrated.srs.items['vocab:orphan-lama']?.lvl).toBe(2)

  // Field invalid/orphan dibersihkan atau jatuh ke fallback aman
  expect(migrated.user?.onboarding?.startUnit).toBe('paw-02')
  expect(migrated.progress.placement?.result).toBe('paw-02')
  expect(migrated.user?.settings.city).toBe('fukuoka')
  // Kota yang tidak dikenal dibuang; Kobe sudah rilis, jadi kedatangannya tetap disimpan.
  expect(migrated.user?.settings.arrivals).toEqual(['fukuoka', 'kobe'])
  expect(migrated.user?.closet?.wear).toBeUndefined()
  expect('kostum-orphan-lama' in (migrated.user?.closet?.owned ?? {})).toBe(false)
  expect('lencana-pensiun' in (migrated.user?.badges ?? {})).toBe(false)
  expect(migrated.user?.badges['streak-7']).toBeUndefined()
  expect(Array.isArray(migrated.user?.history)).toBe(false)
  expect(migrated.progress.lessons['rusak-null']).toBeUndefined()
  expect(migrated.progress.units['unit-rusak']).toBeUndefined()
  expect(migrated.srs.items['vocab:korup']).toBeUndefined()
  expect(migrated.srs.items['vocab:nan']).toEqual({ lvl: 0, due: NOW, ok: 0, ng: 1, last: NOW })

  // Idempoten: migrasi kedua menghasilkan state yang identik
  const secondPass = migrate(migrated, NOW)
  expect(secondPass).toEqual(migrated)

  // Fallback resolveSafeStartUnit untuk state kosong jatuh ke paw-01
  expect(resolveSafeStartUnit('tidak-ada', validUnitIds, emptyProgress())).toBe('paw-01')
  expect(resolveSafeStartUnit('paw-05', validUnitIds, emptyProgress())).toBe('paw-05')
  expect(resolveSafeStartUnit('h-u3', validUnitIds, emptyProgress())).toBe('h-u3')

  // sanitizeAppState aman saat menerima progress/srs null total (simulasi row Supabase lama)
  const nullish = sanitizeAppState(
    {
      ...initialState(),
      progress: null as never,
      srs: null as never,
    },
    validUnitIds,
    NOW,
  )
  expect(nullish.progress.lessons).toEqual({})
  expect(nullish.progress.units).toEqual({})
  expect(nullish.srs.items).toEqual({})
})

test('H4B Hiroshima Paw Map 25-48: gerbang tiket, lompat tahap, ujian kota, Tegami, Kostum, Kanji, & Preset T33', () => {
  // 1. Semua 24 Paw Hiroshima (paw-25..paw-48) terdaftar di pawCourse & hiroshimaPaws
  expect(hiroshimaPawCourse).toHaveLength(24)
  expect(hiroshimaPaws.map((paw) => paw.id)).toEqual(
    Array.from({ length: 24 }, (_, i) => `paw-${i + 25}`),
  )
  for (const paw of hiroshimaPawCourse) {
    expect(coursePaw(paw.id)).toBeDefined()
    expect(isPawId(paw.id)).toBe(true)
  }

  // 2. Gerbang paw-25: terkunci untuk akun baru, terbuka lewat tiket-hiroshima ATAU paw-24 selesai
  const paw25 = coursePaw('paw-25')!
  const paw26 = coursePaw('paw-26')!
  expect(coursePawReady(paw25, emptyProgress())).toBe(false)
  const viaTicket = {
    ...emptyProgress(),
    units: { 'tiket-hiroshima': { status: 'completed' as const } },
  }
  expect(coursePawReady(paw25, viaTicket)).toBe(true)
  expect(coursePawReady(paw26, viaTicket)).toBe(false)
  const viaFukuokaDone = {
    ...emptyProgress(),
    lessons: markPawsCompleted(
      {},
      fukuokaPaws.map((paw) => paw.id),
      NOW,
    ),
  }
  expect(coursePawReady(paw25, viaFukuokaDone)).toBe(true)

  // 3. buildPawMap untuk Hiroshima: 12 tahap (2001..2012), paw-25 langsung 'current', ujian paw-hiroshima-ujian
  const hLabels = {
    paw: () => '',
    step: () => '',
    stage: Array.from({ length: HIROSHIMA_PAW_STAGES }, (_, i) => `Tahap H${i + 1}`),
    exam: 'Ujian Hiroshima',
  }
  const hMap = buildPawMap(viaTicket, hLabels, false, 'hiroshima')
  expect(hMap).toHaveLength(12)
  expect(hMap[0]!.meta.id).toBe(HIROSHIMA_STAGE_ID_BASE + 1)
  expect(hMap.at(-1)!.meta.id).toBe(HIROSHIMA_CITY_STAGE)
  expect(hMap[0]!.units[0]!.meta.id).toBe('paw-25')
  expect(hMap[0]!.units[0]!.meta.code).toBe('25')
  expect(hMap[0]!.units[0]!.status).toBe('current')
  expect(hMap[0]!.units[1]!.status).toBe('locked')
  expect(hMap.at(-1)!.exam).toEqual({
    id: PAW_HIROSHIMA_EXAM,
    title: 'Ujian Hiroshima',
    status: 'locked',
  })

  // 4. Lompat tahap Hiroshima (mis. ke Tahap 4 = 2004 melewati Paw 25..30 dan exam paw-hiroshima-tahap-1..3)
  expect(canSkipTo(hMap[0]!)).toBe(false)
  expect(canSkipTo(hMap[3]!)).toBe(true)
  const skippedH = skippedStagesFrom(hMap, HIROSHIMA_STAGE_ID_BASE + 4)
  expect(skippedH.map((stage) => stage.meta.number)).toEqual([1, 2, 3])
  expect(skippedH.flatMap((stage) => stage.units.map((unit) => unit.meta.id))).toEqual([
    'paw-25',
    'paw-26',
    'paw-27',
    'paw-28',
    'paw-29',
    'paw-30',
  ])
  expect(skippedH.map((stage) => stageSkipExamId(stage))).toEqual([
    hiroshimaStageExams[0]!.id,
    hiroshimaStageExams[1]!.id,
    hiroshimaStageExams[2]!.id,
  ])

  // 5. Tegami Hiroshima (surat-h3..surat-h9) ikut terbuka saat tahap Paw Hiroshima sepadan selesai
  const letters = (lettersJson as { letters: LetterScript[] }).letters
  const afterH3 = {
    ...viaTicket,
    lessons: markPawsCompleted(
      {},
      ['paw-25', 'paw-26', 'paw-27', 'paw-28', 'paw-29', 'paw-30'],
      NOW,
    ),
  }
  const unlockedH3 = unlockedLetters(course, afterH3, letters).map((letter) => letter.id)
  expect(unlockedH3).toContain('surat-h3')
  expect(unlockedH3).not.toContain('surat-h4')

  // 6. Setelah seluruh 36 Paw selesai: ujian kota Hiroshima, ujian N5, kota Okayama, & semua surat Hiroshima terbuka
  const all36 = {
    ...emptyProgress(),
    lessons: markPawsCompleted(
      {},
      [...fukuokaPaws, ...hiroshimaPaws].map((paw) => paw.id),
      NOW,
    ),
  }
  const hMapDone = buildPawMap(all36, hLabels, false, 'hiroshima')
  expect(hMapDone.at(-1)!.exam?.status).toBe('current')
  const n5 = levelExamOf(course, all36, 'N5')
  expect(n5?.unlocked).toBe(true)
  expect(n5?.examIds).toEqual([
    ...pawStageExams.map((exam) => exam.id),
    ...hiroshimaStageExams.map((exam) => exam.id),
  ])
  const unlockedAllH = unlockedLetters(course, all36, letters).map((letter) => letter.id)
  for (const id of [
    'surat-h3',
    'surat-h4',
    'surat-h5',
    'surat-h6',
    'surat-h7',
    'surat-h8',
    'surat-h9',
  ])
    expect(unlockedAllH).toContain(id)

  // 7. Kostum Hiroshima (momiji) terbuka di Toko ketika Hiroshima terbuka lewat Paw/tiket
  const citiesViaTicket = openCities(course, viaTicket)
  expect(citiesViaTicket).toContain('hiroshima')
  expect(inShop(catalogEntry('momiji')!, citiesViaTicket)).toBe(true)

  // 8. Rak Kanji memuat 100/100 Kanji N5 (54 Fukuoka + 46 Hiroshima)
  const allItems = itemsJson as unknown as Item[]
  const kanjiItems = allItems.filter((item) => item.type === 'kanji')
  const library = kanjiLibrary(kanjiItems)
  const fukKanji = library.find((group) => group.id === 'fukuoka')?.kanji ?? []
  const hirKanji = library.find((group) => group.id === 'hiroshima')?.kanji ?? []
  expect(fukKanji).toHaveLength(54)
  expect(hirKanji).toHaveLength(46)
})

test('Okayama Paw Map 49-72: gerbang tiket, lompat tahap, ujian kota, Tegami, & 96 Kanji N4', () => {
  // 1. Semua 24 Paw Okayama (paw-49..paw-72, Okayama 24 Paw) terdaftar di pawCourse & okayamaPaws
  expect(okayamaPawCourse).toHaveLength(24)
  expect(okayamaPaws.map((paw) => paw.id)).toEqual(
    Array.from({ length: 24 }, (_, i) => `paw-${i + 49}`),
  )
  for (const paw of okayamaPawCourse) {
    expect(coursePaw(paw.id)).toBeDefined()
    expect(isPawId(paw.id)).toBe(true)
  }

  // 2. Gerbang paw-49: terkunci untuk akun baru, terbuka lewat tiket-okayama ATAU paw-48 selesai
  const paw49 = coursePaw('paw-49')!
  const paw50 = coursePaw('paw-50')!
  expect(coursePawReady(paw49, emptyProgress())).toBe(false)
  const viaTicket = {
    ...emptyProgress(),
    units: { 'tiket-okayama': { status: 'completed' as const } },
  }
  expect(coursePawReady(paw49, viaTicket)).toBe(true)
  expect(coursePawReady(paw50, viaTicket)).toBe(false)
  const viaHiroshimaDone = {
    ...emptyProgress(),
    lessons: markPawsCompleted(
      {},
      [...fukuokaPaws, ...hiroshimaPaws].map((paw) => paw.id),
      NOW,
    ),
  }
  expect(coursePawReady(paw49, viaHiroshimaDone)).toBe(true)

  // 3. buildPawMap untuk Okayama: 12 tahap (3001..3012), paw-49 langsung 'current', ujian paw-okayama-ujian
  const oLabels = {
    paw: () => '',
    step: () => '',
    stage: Array.from({ length: OKAYAMA_PAW_STAGES }, (_, i) => `Tahap O${i + 1}`),
    exam: 'Ujian Okayama',
  }
  const oMap = buildPawMap(viaTicket, oLabels, false, 'okayama')
  expect(oMap).toHaveLength(12)
  expect(oMap[0]!.meta.id).toBe(OKAYAMA_STAGE_ID_BASE + 1)
  expect(oMap.at(-1)!.meta.id).toBe(OKAYAMA_CITY_STAGE)
  expect(oMap[0]!.units[0]!.meta.id).toBe('paw-49')
  expect(oMap[0]!.units[0]!.meta.code).toBe('49')
  expect(oMap[0]!.units[0]!.status).toBe('current')
  expect(oMap[0]!.units[1]!.status).toBe('locked')
  expect(oMap.at(-1)!.exam).toEqual({
    id: PAW_OKAYAMA_EXAM,
    title: 'Ujian Okayama',
    status: 'locked',
  })

  // 4. Lompat tahap Okayama (ke Tahap 3 = 3003 melewati Paw 49..52 dan exam paw-okayama-tahap-1..2)
  expect(canSkipTo(oMap[0]!)).toBe(false)
  expect(canSkipTo(oMap[2]!)).toBe(true)
  const skippedO = skippedStagesFrom(oMap, OKAYAMA_STAGE_ID_BASE + 3)
  expect(skippedO.map((stage) => stage.meta.number)).toEqual([1, 2])
  expect(skippedO.flatMap((stage) => stage.units.map((unit) => unit.meta.id))).toEqual([
    'paw-49',
    'paw-50',
    'paw-51',
    'paw-52',
  ])
  expect(skippedO.map((stage) => stageSkipExamId(stage))).toEqual([
    okayamaStageExams[0]!.id,
    okayamaStageExams[1]!.id,
  ])

  // 5. Tegami Okayama (surat-o1..surat-o8) terbuka setelah tahap peta Paw yang memuat akhir materinya
  // (Okayama 24 Paw: surat-o1 di tahap 2 = Paw 51–52, surat-o2 di tahap 3).
  const letters = (lettersJson as { letters: LetterScript[] }).letters
  const afterO1 = {
    ...viaTicket,
    lessons: markPawsCompleted({}, ['paw-49', 'paw-50', 'paw-51', 'paw-52'], NOW),
  }
  const unlockedO1 = unlockedLetters(course, afterO1, letters).map((letter) => letter.id)
  expect(unlockedO1).toContain('surat-o1')
  expect(unlockedO1).not.toContain('surat-o2')

  const all52 = {
    ...emptyProgress(),
    lessons: markPawsCompleted(
      {},
      allMapPaws.map((paw) => paw.id),
      NOW,
    ),
  }
  const oMapDone = buildPawMap(all52, oLabels, false, 'okayama')
  expect(oMapDone.at(-1)!.exam?.status).toBe('current')
  const unlockedAllO = unlockedLetters(course, all52, letters).map((letter) => letter.id)
  for (let i = 1; i <= 8; i++) expect(unlockedAllO).toContain(`surat-o${i}`)

  // 6. Rak Kanji memuat 96 Kanji N4 Okayama
  const allItems = itemsJson as unknown as Item[]
  const kanjiItems = allItems.filter((item) => item.type === 'kanji')
  const library = kanjiLibrary(kanjiItems)
  const okaKanji = library.find((group) => group.id === 'okayama')?.kanji ?? []
  expect(okaKanji).toHaveLength(96)
})

test('migrasi non-destruktif v12 -> v13: progres Paw, SRS, ujian tahap, dan startUnit dipetakan tanpa reset', () => {
  const base = initialState()
  const v12State: AppState = {
    ...base,
    user: {
      ...newUser(NOW - 86_400_000),
      contentVersion: 12,
      onboarding: {
        reason: 'kerja',
        dailyGoal: 2,
        kana: 'none',
        startUnit: 'paw-37',
        completedAt: NOW - 86_400_000,
      },
    },
    progress: {
      ...emptyProgress(),
      placement: { result: 'paw-37', takenAt: NOW - 86_400_000 },
      lessons: {
        'paw-04:palm': {
          completedAt: NOW - 1000,
          bestAccuracy: 0.95,
          timesCompleted: 1,
          sessionsDone: 1,
        },
        'paw-18:palm': {
          completedAt: NOW - 900,
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 1,
        },
        'paw-19:one': {
          completedAt: NOW - 800,
          bestAccuracy: 0.9,
          timesCompleted: 1,
          sessionsDone: 3,
        },
        'paw-37:palm': {
          completedAt: NOW - 700,
          bestAccuracy: 0.88,
          timesCompleted: 1,
          sessionsDone: 1,
        },
        'chat:paw-87': {
          completedAt: NOW - 600,
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 1,
        },
      },
      units: {
        'paw-04': { status: 'completed' },
        'paw-tahap-2-ujian': { status: 'completed', testScore: 0.9 },
        'paw-hiroshima-tahap-1-ujian': { status: 'completed', testScore: 0.85 },
      },
    },
    srs: {
      items: {
        'vocab:paw-01:self': { lvl: 3, due: NOW + 1000, ok: 5, ng: 0, last: NOW - 500 },
        'vocab:paw-04:hitotsu': { lvl: 2, due: NOW + 1000, ok: 3, ng: 0, last: NOW - 500 },
        'vocab:paw-04:hitori': { lvl: 2, due: NOW + 1000, ok: 3, ng: 0, last: NOW - 500 },
        'kanji:一': { lvl: 4, due: NOW + 1000, ok: 6, ng: 0, last: NOW - 500 },
      },
    },
  }
  const migrated = migrateN524Paw(v12State, v13MigrationJson as V13MigrationTable)
  expect(migrated.user?.contentVersion).toBe(13)
  expect(migrated.user?.onboarding?.startUnit).toBe('paw-49')
  expect(migrated.progress.placement?.result).toBe('paw-49')
  // paw-04 dipecah menjadi paw-04 dan paw-05 -> keduanya mewarisi progres palm dan unit.
  expect(migrated.progress.lessons['paw-04:palm']?.completedAt).toBe(NOW - 1000)
  expect(migrated.progress.lessons['paw-05:palm']?.completedAt).toBe(NOW - 1000)
  expect(migrated.progress.units['paw-04']?.status).toBe('completed')
  expect(migrated.progress.units['paw-05']?.status).toBe('completed')
  // paw-18 (akhir Fukuoka lama) -> paw-24; paw-19 (awal Hiroshima lama) -> paw-25; paw-37 -> paw-49.
  expect(migrated.progress.lessons['paw-24:palm']?.completedAt).toBe(NOW - 900)
  expect(migrated.progress.lessons['paw-25:one']?.completedAt).toBe(NOW - 800)
  expect(migrated.progress.lessons['paw-49:palm']?.completedAt).toBe(NOW - 700)
  expect(migrated.progress.lessons['chat:paw-99']?.completedAt).toBe(NOW - 600)
  // SRS kata dari Paw yang dipecah dipetakan tepat ke Paw barunya masing-masing.
  expect(migrated.srs.items['vocab:paw-01:self']?.lvl).toBe(3)
  expect(migrated.srs.items['vocab:paw-04:hitotsu']?.lvl).toBe(2)
  expect(migrated.srs.items['vocab:paw-05:hitori']?.lvl).toBe(2)
  expect(migrated.srs.items['kanji:一']?.lvl).toBe(4)
  // Idempoten: menjalankan migrasi kedua kali tidak mengubah apa pun.
  expect(migrateN524Paw(migrated, v13MigrationJson as V13MigrationTable)).toBe(migrated)
})

test('peta 11 kota: semua kota punya 12 judul tahap (id & en) dan buildPawMap merender lengkap 24 Paw', () => {
  const stageLabels = (
    strings: typeof idStrings | typeof enStrings,
    city: (typeof PAW_MAP_CITIES)[number],
  ) =>
    city === 'sendai'
      ? strings.home.sendaiPawStages
      : city === 'tokyo'
        ? strings.home.tokyoPawStages
        : city === 'yokohama'
          ? strings.home.yokohamaPawStages
          : city === 'shizuoka'
            ? strings.home.shizuokaPawStages
            : city === 'nagoya'
              ? strings.home.nagoyaPawStages
              : city === 'kyoto'
                ? strings.home.kyotoPawStages
                : city === 'osaka'
                  ? strings.home.osakaPawStages
                  : city === 'kobe'
                    ? strings.home.kobePawStages
                    : city === 'okayama'
                      ? strings.home.okayamaPawStages
                      : city === 'hiroshima'
                        ? strings.home.hiroshimaPawStages
                        : strings.home.pawStages

  for (const city of PAW_MAP_CITIES) {
    const idStageTitles = stageLabels(idStrings, city)
    const enStageTitles = stageLabels(enStrings, city)
    expect(idStageTitles).toHaveLength(12)
    expect(enStageTitles).toHaveLength(12)
    const stages = buildPawMap(
      emptyProgress(),
      {
        paw: (paw) => paw.title?.id ?? paw.id,
        step: (title) => title.id,
        stage: idStageTitles,
        exam: `Ujian ${city}`,
      },
      true,
      city,
    )
    expect(stages).toHaveLength(12)
    expect(stages.flatMap((stage) => stage.units)).toHaveLength(24)
    expect(stages.every((stage) => stage.meta.title.length > 0)).toBe(true)
    expect(stages.at(-1)?.exam?.id).toBeTruthy()
  }
})
