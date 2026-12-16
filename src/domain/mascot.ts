/** Empat kucing yang bisa diadopsi. Kepribadian memengaruhi gerak diam dan celetukannya. */
export const MASCOTS = ['atum', 'miko', 'ace', 'mochi'] as const
export type MascotId = (typeof MASCOTS)[number]

export const DEFAULT_MASCOT: MascotId = 'atum'

export const isMascot = (value: unknown): value is MascotId =>
  typeof value === 'string' && (MASCOTS as readonly string[]).includes(value)

export const CAT_MOODS = ['idle', 'happy', 'sad', 'sleep', 'cheer', 'walk', 'wave'] as const
export type CatMood = (typeof CAT_MOODS)[number]

/** 16 ekspresi wajah 2D anime yang bisa dipasangkan bebas dengan gerak maskot. */
export const CAT_EXPRESSIONS = [
  'normal',
  'happy',
  'cry',
  'shock',
  'sleep',
  'wink',
  'pout',
  'starry',
  'love',
  'shy',
  'dizzy',
  'sleepy',
  'smug',
  'blank',
  'fired',
  'laugh',
] as const
export type CatExpression = (typeof CAT_EXPRESSIONS)[number]

/** Arah hadap 2D alami (misalnya dua kucing saling menatap di Obrolan dan Cerita). */
export type CatFacing = 'front' | 'left' | 'right'

/** Reaksi sekali jalan; suasana hati lain tetap memakai gerak bawaannya. */
export type CatReaction = 'correct' | 'wrong' | 'combo'
