export const CAT_STAGES = ['bayi', 'anak', 'remaja', 'muda', 'dewasa'] as const
export type CatStage = (typeof CAT_STAGES)[number]

export const CAT_MOODS = ['idle', 'happy', 'sad', 'sleep', 'cheer'] as const
export type CatMood = (typeof CAT_MOODS)[number]

export const STAGE_MIN_XP: Record<CatStage, number> = {
  bayi: 0,
  anak: 1000,
  remaja: 5500,
  muda: 12000,
  dewasa: 30000,
}

const STAGE_AGE_MONTHS: Record<CatStage, number> = {
  bayi: 2,
  anak: 4,
  remaja: 8,
  muda: 18,
  dewasa: 36,
}

const XP_PER_MONTH_AFTER_ADULT = 1500

export function stageForXp(xp: number): CatStage {
  let stage: CatStage = 'bayi'
  for (const candidate of CAT_STAGES) {
    if (xp >= STAGE_MIN_XP[candidate]) stage = candidate
  }
  return stage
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
}

export function catGrowth(xp: number): CatGrowth {
  const total = Math.max(0, xp)
  const stage = stageForXp(total)
  const next = nextStage(stage)
  if (!next) {
    return { stage, ageMonths: ageInMonths(total), next, xpToNext: 0, progressToNext: 1 }
  }
  const from = STAGE_MIN_XP[stage]
  const to = STAGE_MIN_XP[next]
  return {
    stage,
    ageMonths: ageInMonths(total),
    next,
    xpToNext: to - total,
    progressToNext: (total - from) / (to - from),
  }
}
