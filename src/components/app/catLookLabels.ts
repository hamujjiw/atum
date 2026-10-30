import type { ColorId, PatternId } from '@/domain/catLook'
import type { MascotId } from '@/domain/mascot'
import { t } from '@/strings'

export const patternLabel = (mascot: MascotId, pattern: PatternId) =>
  pattern === 'asli' ? t.look.original(t.mascots[mascot].name) : t.look.patternName[pattern]

export const colorLabel = (pattern: PatternId, color: ColorId) =>
  t.look.pairName[pattern]?.[color] ?? t.look.colorName[color]
