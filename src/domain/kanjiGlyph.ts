import type { Item } from './content'
import { kanjiReadingMap } from './readingLetters'

export function kanjiGlyphReading(item: Item): string {
  const readings = kanjiReadingMap([item]).get(item.jp) ?? []
  return readings.includes(item.audioText) ? item.audioText : (readings[0] ?? item.audioText)
}
