import type { Item } from '@/domain/content'
import { kotobaN3ToItem, type KotobaN3Pack, type KotobaN3Word } from '@/domain/kotobaN3'
import { displayGlossary, ensureEnDict, translateContentText } from './contentService'

let cachedPack: KotobaN3Pack | null = null
let cachedItems: Record<string, Item> | null = null
let cachedWordsByKey: Map<string, KotobaN3Word> | null = null
let loading: Promise<KotobaN3Pack> | null = null

function localizePack(raw: KotobaN3Pack): KotobaN3Pack {
  return {
    ...raw,
    themes: raw.themes.map((theme) => ({
      ...theme,
      title: translateContentText(theme.title),
      words: theme.words.map((word) => ({
        ...word,
        meaning: translateContentText(word.meaning),
        example: {
          ...word.example,
          meaning: translateContentText(word.example.meaning),
        },
      })),
    })),
  }
}

function populateCaches(pack: KotobaN3Pack) {
  const items: Record<string, Item> = {}
  const byKey = new Map<string, KotobaN3Word>()
  for (const theme of pack.themes) {
    for (const word of theme.words) {
      const item = kotobaN3ToItem(word)
      items[item.id] = item
      byKey.set(word.key, word)
      // Daftarkan ke kamus tampilan agar HintText di Ulangan/Daftar Kata menampilkan furigana G45.
      if (!displayGlossary.has(word.jp)) {
        displayGlossary.set(word.jp, {
          romaji: '',
          meaning: word.meaning,
          id: word.id,
          ...(word.kana && word.kana !== word.jp ? { kana: word.kana } : {}),
        })
      }
    }
  }
  cachedPack = pack
  cachedItems = items
  cachedWordsByKey = byKey
}

/** Muat paket Kotoba N3 secara malas (beserta ember kamus EN bila bahasa aktif Inggris). */
export async function loadKotobaN3(): Promise<KotobaN3Pack> {
  if (cachedPack) return cachedPack
  if (!loading) {
    loading = Promise.all([import('../../../content/kotoba-n3.json'), ensureEnDict('kotoba-n3')])
      .then(([mod]) => {
        const localized = localizePack(mod.default as unknown as KotobaN3Pack)
        populateCaches(localized)
        return localized
      })
      .finally(() => {
        loading = null
      })
  }
  return loading
}

export async function loadKotobaN3Items(): Promise<Record<string, Item>> {
  if (!cachedItems) await loadKotobaN3()
  return cachedItems ?? {}
}

export function getCachedKotobaN3Items(): Record<string, Item> | null {
  return cachedItems
}

export function getCachedKotobaN3WordByKey(key: string): KotobaN3Word | undefined {
  return cachedWordsByKey?.get(key)
}
