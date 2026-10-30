export const CAT_STAGES = ['bayi', 'anak', 'remaja', 'muda', 'dewasa'] as const
export type CatStage = (typeof CAT_STAGES)[number]

export const CAT_MOODS = ['idle', 'happy', 'sad', 'sleep', 'cheer', 'walk', 'wave'] as const
export type CatMood = (typeof CAT_MOODS)[number]

/**
 * Level tempat kucing berganti bentuk. Dengan satu unit sekitar 170 XP: anak di Unit 1, remaja di awal Tahap 2,
 * muda di akhir Tahap 3, dewasa di Tahap 6. Sampai unit terakhir kira-kira Lv 33.
 */
export const STAGE_LEVEL: Record<CatStage, number> = {
  bayi: 1,
  anak: 3,
  remaja: 8,
  muda: 17,
  dewasa: 24,
}

/** XP untuk naik dari `level` ke level berikutnya: 30 di awal, naik 5 tiap level, paling banyak 100. */
function levelCost(level: number): number {
  return Math.min(30 + 5 * (level - 1), 100)
}

export function levelMinXp(level: number): number {
  let xp = 0
  for (let current = 1; current < level; current += 1) xp += levelCost(current)
  return xp
}

export function levelForXp(xp: number): number {
  let level = 1
  let next = levelCost(1)
  while (xp >= next) {
    level += 1
    next += levelCost(level)
  }
  return level
}

export const STAGE_MIN_XP = Object.fromEntries(
  CAT_STAGES.map((stage) => [stage, levelMinXp(STAGE_LEVEL[stage])]),
) as Record<CatStage, number>

/** Batas lama sebelum kursus diperluas, hanya untuk menjaga kucing pengguna lama tidak mengecil. */
const LEGACY_STAGE_MIN_XP: Record<CatStage, number> = {
  bayi: 0,
  anak: 100,
  remaja: 500,
  muda: 1500,
  dewasa: 4000,
}

const STAGE_AGE_MONTHS: Record<CatStage, number> = {
  bayi: 2,
  anak: 4,
  remaja: 8,
  muda: 18,
  dewasa: 36,
}

const XP_PER_MONTH_AFTER_ADULT = 250

function stageFrom(thresholds: Record<CatStage, number>, xp: number): CatStage {
  let stage: CatStage = 'bayi'
  for (const candidate of CAT_STAGES) {
    if (xp >= thresholds[candidate]) stage = candidate
  }
  return stage
}

export function stageForXp(xp: number): CatStage {
  return stageFrom(STAGE_MIN_XP, xp)
}

export function legacyStageForXp(xp: number): CatStage {
  return stageFrom(LEGACY_STAGE_MIN_XP, xp)
}

/** Bentuk yang lebih besar dari dua bentuk. Kucing tidak pernah mengecil. */
export function largerStage(a: CatStage, b: CatStage | undefined): CatStage {
  if (!b) return a
  return CAT_STAGES.indexOf(b) > CAT_STAGES.indexOf(a) ? b : a
}

/** Bentuk kucing dari XP, tidak lebih kecil dari bentuk terbesar yang pernah dicapai. */
export function catStageOf(xp: number, reached?: CatStage): CatStage {
  return largerStage(stageForXp(xp), reached)
}

export function nextStage(stage: CatStage): CatStage | null {
  const index = CAT_STAGES.indexOf(stage)
  return CAT_STAGES[index + 1] ?? null
}

export function ageInMonths(xp: number): number {
  const stage = stageForXp(Math.max(0, xp))
  const from = STAGE_MIN_XP[stage]
  const startAge = STAGE_AGE_MONTHS[stage]
  const next = nextStage(stage)
  if (!next) return startAge + Math.floor((xp - from) / XP_PER_MONTH_AFTER_ADULT)
  const span = STAGE_MIN_XP[next] - from
  const months = STAGE_AGE_MONTHS[next] - startAge
  return startAge + Math.floor(((xp - from) / span) * months)
}

export interface CatGrowth {
  stage: CatStage
  ageMonths: number
  next: CatStage | null
  xpToNext: number
  progressToNext: number
  level: number
  /** XP awal level ini dan awal level berikutnya. */
  levelFrom: number
  levelTo: number
  xpToLevel: number
  progressToLevel: number
}

export function catGrowth(xp: number, reached?: CatStage): CatGrowth {
  const total = Math.max(0, xp)
  const stage = catStageOf(total, reached)
  const next = nextStage(stage)
  const level = levelForXp(total)
  const levelFrom = levelMinXp(level)
  const levelTo = levelMinXp(level + 1)
  const ageMonths = Math.max(ageInMonths(total), STAGE_AGE_MONTHS[stage])
  const base = {
    stage,
    ageMonths,
    next,
    level,
    levelFrom,
    levelTo,
    xpToLevel: levelTo - total,
    progressToLevel: (total - levelFrom) / (levelTo - levelFrom),
  }
  if (!next) return { ...base, xpToNext: 0, progressToNext: 1 }
  const from = STAGE_MIN_XP[stage]
  const to = STAGE_MIN_XP[next]
  return {
    ...base,
    xpToNext: Math.max(0, to - total),
    progressToNext: Math.min(1, Math.max(0, (total - from) / (to - from))),
  }
}
