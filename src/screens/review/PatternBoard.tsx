import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import page from '@/components/app/Page.module.css'
import { HintText } from '@/components/exercises/HintText'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import {
  isPatternLearned,
  loadPatternDetail,
  pawPatternCount,
  pawPatternSections,
  type PawPattern,
  type PawPatternDetail,
} from '@/domain/pawPatterns'
import type { PawMapCity } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { useDevicePref } from '@/hooks/useDevicePref'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './PatternBoard.module.css'

/**
 * Rangkuman pola tata bahasa yang sudah dipelajari di dalam Tab Ulangan:
 * dikelompokkan per kota dan Paw, dapat dicari, dengan lembar detail berisi rumus, penjelasan,
 * contoh kalimat bersuara, dan pintasan membuka Paw sumbernya.
 */
export function PatternBoard() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const [adminAllLearned] = useDevicePref('adminAllLearned')
  const allLearned = admin && adminAllLearned
  const [query, setQuery] = useState('')
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [open, setOpen] = useState<PawPattern | null>(null)
  const [loaded, setLoaded] = useState<{ id: string; detail: PawPatternDetail | null } | null>(null)

  const { value, city, upcomingLevel, picker } = useCollectionCity({
    onCityChange: () => {
      setQuery('')
      setShowUpcoming(false)
    },
  })
  const activeCity = value as PawMapCity
  const locale = localeService.locale
  const { learned, total } = useMemo(
    () => pawPatternCount(activeCity, progress, allLearned),
    [activeCity, progress, allLearned],
  )

  useEffect(() => {
    if (!open) return
    let alive = true
    void loadPatternDetail(open).then((result) => {
      if (!alive) return
      setLoaded({ id: open.id, detail: result })
      if (result?.examples.length) {
        audioService.preload(result.examples.map((ex) => ex.jp))
      }
    })
    return () => {
      alive = false
    }
  }, [open])

  const detail = open && loaded?.id === open.id ? loaded.detail : null
  const loading = open !== null && loaded?.id !== open.id

  const needle = query.trim().toLowerCase()
  const sections = useMemo(() => {
    const citySections = pawPatternSections.filter((section) => section.city === activeCity)
    return citySections
      .map((section) => {
        const pawTitle =
          section.number === 1
            ? t.paw01.title
            : (section.title?.[locale] ?? `Paw ${section.number}`)
        const matched = section.patterns.filter((entry) => {
          const isLearned = isPatternLearned(progress, entry, allLearned)
          if (!showUpcoming && !needle && !isLearned) return false
          if (!needle) return true
          return (
            entry.title.toLowerCase().includes(needle) ||
            entry.reason.id.toLowerCase().includes(needle) ||
            entry.reason.en.toLowerCase().includes(needle) ||
            pawTitle.toLowerCase().includes(needle) ||
            `paw ${entry.pawNumber}`.includes(needle)
          )
        })
        return { ...section, pawTitle, matched }
      })
      .filter((section) => section.matched.length > 0)
  }, [activeCity, allLearned, locale, needle, progress, showUpcoming])

  const upcomingCount = Math.max(0, total - learned)

  return (
    <div className={styles.board}>
      <section className={styles.hero}>
        <CollectionPicker {...picker} />
        {!upcomingLevel && (
          <>
            <CollectionProgress
              city={city?.name ?? activeCity}
              level={city?.jlptLevel}
              count={learned}
              total={total}
              label={t.patterns.count(learned, total)}
            />
            <div className={styles.searchWrap}>
              <input
                type="search"
                className={styles.searchInput}
                value={query}
                aria-label={t.patterns.searchLabel}
                placeholder={t.patterns.searchPlaceholder}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className={styles.searchClear}
                  aria-label={t.patterns.clearSearch}
                  onClick={() => setQuery('')}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {!upcomingLevel &&
        (sections.length === 0 ? (
          <section className={styles.empty}>
            <p className={page.small}>
              {needle ? t.patterns.emptySearch : t.patterns.emptyLearned}
            </p>
            {!needle && upcomingCount > 0 && !showUpcoming && (
              <Button variant="secondary" onClick={() => setShowUpcoming(true)}>
                {t.patterns.showAll(total)}
              </Button>
            )}
          </section>
        ) : (
          <div className={styles.sections}>
            {sections.map((section) => (
              <section
                key={section.pawId}
                className={styles.section}
                aria-labelledby={`pat-${section.pawId}`}
              >
                <div className={styles.sectionHead}>
                  <span className={styles.pawBadge}>Paw {section.number}</span>
                  <h2 id={`pat-${section.pawId}`} className={styles.sectionTitle}>
                    {section.pawTitle}
                  </h2>
                </div>
                <ul className={styles.cards}>
                  {section.matched.map((entry) => {
                    const done = isPatternLearned(progress, entry, allLearned)
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          className={cx(styles.card, !done && styles.cardLocked)}
                          onClick={() => setOpen(entry)}
                        >
                          <span className={styles.cardMain}>
                            <Jp className={styles.formula}>{entry.title}</Jp>
                            <span className={styles.reason}>{entry.reason[locale]}</span>
                          </span>
                          <span className={styles.cardEnd} aria-hidden="true">
                            <Icon name={done ? 'chevronRight' : 'lock'} size={18} />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        ))}

      {!upcomingLevel && !needle && upcomingCount > 0 && sections.length > 0 && (
        <button
          type="button"
          className={styles.toggleAll}
          onClick={() => setShowUpcoming((value) => !value)}
        >
          {showUpcoming ? t.patterns.onlyLearned : t.patterns.showUpcoming(upcomingCount)}
        </button>
      )}

      <BottomSheet
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ? open.title : ''}
        footer={
          open ? (
            <Button block onClick={() => navigate(`/pelajaran/${open.pawId}`)}>
              {t.patterns.openPaw(open.pawNumber)}
            </Button>
          ) : undefined
        }
      >
        {open && (
          <div className={styles.sheetBody}>
            <span className={styles.originPill}>
              Paw {open.pawNumber} · {city?.name ?? open.city}
            </span>
            {detail?.use?.[locale] && <p className={styles.useNote}>{detail.use[locale]}</p>}
            <p className={styles.detailBody}>{detail?.body?.[locale] || open.reason[locale]}</p>
            {loading && <p className={page.small}>{t.patterns.loadingExamples}</p>}
            {!loading && detail && detail.examples.length > 0 && (
              <div className={styles.examplesBox}>
                <h3 className={styles.examplesTitle}>{t.patterns.examplesTitle}</h3>
                <ul className={styles.examples}>
                  {detail.examples.map((ex, idx) => (
                    <li key={idx} className={styles.exampleRow}>
                      <button
                        type="button"
                        className={styles.listenBtn}
                        aria-label={t.review.listenTo(ex.jp)}
                        onClick={() => audioService.play(ex.jp)}
                      >
                        <Icon name="volume" size={18} />
                      </button>
                      <span className={styles.exampleText}>
                        <HintText text={ex.jp} hints={false} className={styles.exampleJp} />
                        <span className={styles.exampleMeaning}>{ex.meaning[locale]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
