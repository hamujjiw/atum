import { Mastery } from '@/components/ui/Mastery'
import { useEffect, useMemo, useState } from 'react'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { Icon } from '@/components/ui'
import { allUnits } from '@/domain/courseView'
import { bucketsForLevel } from '@/domain/voiceBuckets'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useSrsDictionary } from '@/hooks/useSrsDictionary'
import { audioService } from '@/services'
import { course } from '@/services/local/contentService'
import { ensureVoiceBuckets } from '@/services/local/voicePack'
import { t } from '@/strings'
import { HintText } from '@/components/exercises/HintText'
import styles from './Review.module.css'

type Filter = 'all' | 'vocab' | 'pattern' | 'weak'
const FILTERS: Filter[] = ['all', 'vocab', 'pattern', 'weak']
const COLLAPSED = 8
const WEAK_LEVEL = 2

const courseOrder = new Map(
  allUnits(course)
    .flatMap((unit) => unit.items)
    .map((id, index) => [id, index]),
)

const PRELOADED = 40

export function WordList() {
  const srs = useActiveSrs(true)
  const dict = useSrsDictionary(srs.items)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)

  const words = useMemo(
    () =>
      Object.entries(srs.items)
        .flatMap(([id, entry]) => {
          const item = dict[id]
          return item && item.type !== 'kana' ? [{ item, level: entry.lvl }] : []
        })
        .sort(
          (a, b) =>
            (courseOrder.get(a.item.id) ?? Infinity) - (courseOrder.get(b.item.id) ?? Infinity),
        ),
    [srs.items, dict],
  )
  // Kata di bagian atas daftar diunduh suaranya lebih awal supaya tombol dengar langsung berbunyi.
  useEffect(() => {
    const hasKn3 = words.some(({ item }) => item.id.startsWith('kn3-'))
    const preload = () =>
      audioService.preload(words.slice(0, PRELOADED).map(({ item }) => item.audioText))
    if (hasKn3) {
      void ensureVoiceBuckets(bucketsForLevel('N3', 'kotoba-n3')).then(preload)
    } else {
      preload()
    }
  }, [words])
  if (words.length === 0) return null

  const needle = query.trim().toLowerCase()
  const shown = words.filter(({ item, level }) => {
    const matchFilter =
      filter === 'all' ? true : filter === 'weak' ? level <= WEAK_LEVEL : item.type === filter
    if (!matchFilter) return false
    if (!needle) return true
    return (
      item.jp.toLowerCase().includes(needle) ||
      (item.kana ?? '').toLowerCase().includes(needle) ||
      (item.meaning ?? '').toLowerCase().includes(needle)
    )
  })
  const visible = expanded ? shown : shown.slice(0, COLLAPSED)

  return (
    <section className={styles.words} aria-labelledby="words-title">
      <div className={page.cardHead}>
        <h2 id="words-title" className={page.cardTitle}>
          {t.review.wordsTitle}
        </h2>
        <span className={page.small}>{t.review.wordsCount(words.length)}</span>
      </div>
      <div className={styles.searchWrap}>
        <input
          type="search"
          className={styles.searchInput}
          value={query}
          aria-label={t.review.searchLabel}
          placeholder={t.review.searchPlaceholder}
          onChange={(event) => {
            setQuery(event.target.value)
            setExpanded(false)
          }}
        />
        {query && (
          <button
            type="button"
            className={styles.searchClear}
            aria-label={t.review.clearSearch}
            onClick={() => setQuery('')}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
      <Segmented<Filter>
        label={t.review.filterLabel}
        value={filter}
        options={FILTERS.map((value) => ({ value, label: t.review.filters[value] }))}
        onChange={(value) => {
          setFilter(value)
          setExpanded(false)
        }}
      />
      {visible.length === 0 ? (
        <p className={page.small}>{t.review.wordsEmpty}</p>
      ) : (
        <ul className={page.list}>
          {visible.map(({ item, level }) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.wordListen}
                aria-label={t.review.listenTo(item.jp)}
                onClick={() => audioService.play(item.audioText)}
              >
                <Icon name="volume" size={20} />
              </button>
              <span className={page.grow}>
                <HintText text={item.jp} kana={item.kana} hints={false} className={styles.wordJp} />
                <span className={page.small}>{item.meaning}</span>
              </span>
              <Mastery level={level} size={24} label={t.review.levelOf(level)} />
            </li>
          ))}
        </ul>
      )}
      {shown.length > COLLAPSED && (
        <button type="button" className={styles.more} onClick={() => setExpanded(!expanded)}>
          {expanded ? t.review.showLess : t.review.showAll(shown.length)}
        </button>
      )}
    </section>
  )
}
