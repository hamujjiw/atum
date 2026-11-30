export const JAPAN_SEASONS = {
  winter: { kanji: '冬', kana: 'ふゆ' },
  hanami: { kanji: '春', kana: 'はる' },
  summer: { kanji: '夏', kana: 'なつ' },
  autumn: { kanji: '秋', kana: 'あき' },
} as const

export type Season = keyof typeof JAPAN_SEASONS

export function seasonOverride(search: string): Season | null {
  const season = new URLSearchParams(search).get('season')
  return season === 'winter' || season === 'hanami' || season === 'summer' || season === 'autumn'
    ? season
    : null
}

export function japanSeason(now = new Date()): Season {
  const month = Number(
    new Intl.DateTimeFormat('en', { timeZone: 'Asia/Tokyo', month: 'numeric' }).format(now),
  )
  return month <= 2 || month === 12
    ? 'winter'
    : month <= 5
      ? 'hanami'
      : month <= 8
        ? 'summer'
        : 'autumn'
}
