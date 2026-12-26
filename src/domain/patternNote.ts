import patternUses from '../../content/pattern-uses.json' with { type: 'json' }
import { optionalChunk } from '@/lib/staleVoiceReload'
import type { PatternNoteRef } from './content'
import { loadPatternDetail, pawPatternSections, type PawPatternExample } from './pawPatterns'

type Text = { id: string; en: string }
export interface PatternNoteContent {
  use: Text
  body: Text
  example?: PawPatternExample
}

const uses = patternUses as Record<string, Text | undefined>
const plain = (text: string) => text.replace(/[\s、。,.？?！!「」“”"]/g, '').toLowerCase()

/** Contoh yang sama dengan jawaban soal, atau yang artinya persis diminta soal, membocorkan jawaban. */
export function revealsAnswer(example: PawPatternExample, note: PatternNoteRef): boolean {
  const jp = plain(example.jp)
  if (note.answers.some((answer) => plain(answer) === jp)) return true
  return (['id', 'en'] as const).some((locale) =>
    plain(note.prompt[locale]).includes(plain(example.meaning[locale])),
  )
}

export async function patternNote(note: PatternNoteRef): Promise<PatternNoteContent | null> {
  const pattern = pawPatternSections
    .find((section) => section.pawId === note.pawId)
    ?.patterns.find((entry) => entry.key === note.pattern)
  if (!pattern) return null
  const detail = await optionalChunk(() => loadPatternDetail(pattern)).catch(() => null)
  return {
    use: uses[pattern.id] ?? pattern.reason,
    body: detail?.body ?? pattern.reason,
    example: detail?.examples.find((example) => !revealsAnswer(example, note)),
  }
}
