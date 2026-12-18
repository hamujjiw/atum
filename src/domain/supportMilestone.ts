export type MilestoneStepKey = 'android' | 'iphone'

export interface MilestoneStep {
  key: MilestoneStepKey
  positionPct: number
  reached: boolean
}

export interface SupportMilestone {
  slug: string
  percent: number
  supportCount: number
  steps: MilestoneStep[]
}

const STEP_KEYS = new Set<string>(['android', 'iphone'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function clampInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

/** Memvalidasi dan menormalkan baris publik `support_milestone_public` (tanpa nominal rupiah). */
export function parseSupportMilestone(raw: unknown): SupportMilestone | null {
  if (!isRecord(raw)) return null
  const slug = typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : null
  const percent = clampInt(raw.percent, 0, 100)
  const supportCount = clampInt(raw.support_count ?? raw.supportCount, 0, Number.MAX_SAFE_INTEGER)
  if (!slug || percent === null || supportCount === null || !Array.isArray(raw.steps)) return null

  const steps: MilestoneStep[] = []
  for (const entry of raw.steps) {
    if (!isRecord(entry) || typeof entry.key !== 'string' || !STEP_KEYS.has(entry.key)) return null
    const positionPct = clampInt(entry.position_pct ?? entry.positionPct, 0, 100)
    if (positionPct === null || typeof entry.reached !== 'boolean') return null
    steps.push({
      key: entry.key as MilestoneStepKey,
      positionPct,
      reached: entry.reached,
    })
  }
  if (steps.length === 0) return null
  return { slug, percent, supportCount, steps }
}
