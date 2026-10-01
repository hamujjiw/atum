/** Empat kucing yang bisa diadopsi. Kepribadian memengaruhi gerak diam dan celetukannya. */
export const MASCOTS = ['atum', 'miko', 'ace', 'mochi'] as const
export type MascotId = (typeof MASCOTS)[number]

export const DEFAULT_MASCOT: MascotId = 'atum'

export const isMascot = (value: unknown): value is MascotId =>
  typeof value === 'string' && (MASCOTS as readonly string[]).includes(value)
