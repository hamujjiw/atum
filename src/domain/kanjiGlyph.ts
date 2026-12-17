import type { Item } from './content'
import { kanjiReadingMap } from './readingLetters'

export function kanjiGlyphReading(item: Item): string {
  const readings = kanjiReadingMap([item]).get(item.jp) ?? []
  const spoken = item.kana ?? item.audioText
  return readings.includes(spoken) ? spoken : (readings[0] ?? spoken)
}
