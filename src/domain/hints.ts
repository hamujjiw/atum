export interface Gloss {
  romaji: string
  meaning: string
  id?: string
}

export interface Segment {
  text: string
  gloss?: Gloss
}

const PUNCTUATION = /[。、？！?!.,\s]/

export function tokenize(text: string, dictionary: Map<string, Gloss>): Segment[] {
  const longest = Math.max(1, ...[...dictionary.keys()].map((key) => key.length))
  const segments: Segment[] = []
  let plain = ''
  let i = 0
  const flush = () => {
    if (plain) segments.push({ text: plain })
    plain = ''
  }
  while (i < text.length) {
    const char = text[i] ?? ''
    if (PUNCTUATION.test(char)) {
      plain += char
      i += 1
      continue
    }
    let match: string | null = null
    for (let size = Math.min(longest, text.length - i); size > 0; size -= 1) {
      const candidate = text.slice(i, i + size)
      if (dictionary.has(candidate)) {
        match = candidate
        break
      }
    }
    if (match) {
      flush()
      segments.push({ text: match, gloss: dictionary.get(match) })
      i += match.length
    } else {
      plain += char
      i += 1
    }
  }
  flush()
  return segments
}
