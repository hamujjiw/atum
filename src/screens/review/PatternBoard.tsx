import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import page from '@/components/app/Page.module.css'
import { DrillGrid, DrillTile } from '@/components/app/DrillTile'
import { PatternBody } from '@/components/app/PatternBody'
import { withJp } from '@/components/app/withJp'
import { HintText } from '@/components/exercises/HintText'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import {
  isPatternLearned,
  addedPatternSession,
  canPractice,
  ownsPattern,
  loadPatternDetail,
  pawPatternCount,
  pawPatternSections,
  type PawPattern,
  type PawPatternDetail,
} from '@/domain/pawPatterns'
import type { PawMapCity } from '@/domain/pawMap'
import { particleEntries, readyParticles } from '@/domain/patternPractice'
import { useAppState } from '@/hooks/useAppState'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { useGuestGate } from '@/hooks/useGuestGate'
import { usePracticeCheck } from '@/hooks/usePracticeCheck'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import patternUses from '../../../content/pattern-uses.json' with { type: 'json' }
import { particleRows } from './particles'
import { ParticleSheet } from './ParticleSheet'
import styles from './PatternBoard.module.css'

const uses = patternUses as Record<string, { id: string; en: string } | undefined>

/**
 * Rangkuman pola tata bahasa yang sudah dipelajari di dalam Tab Ulangan:
 * dikelompokkan per kota dan Paw, dapat dicari, dengan lembar detail berisi rumus, penjelasan,
 * contoh kalimat bersuara, dan pintasan membuka Paw sumbernya.
 */
export function PatternBoard() {
  const navigate = useNavigate()
  const { go, prompt: guestPrompt } = useGuestGate()
  const { user, progress, srs } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const check = usePracticeCheck()
  const { allLearned } = check
  const [query, setQuery] = useState('')
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [open, setOpen] = useState<PawPattern | null>(null)
  const [pickingParticle, setPickingParticle] = useState(false)
  const [loaded, setLoaded] = useState<{
    id: string
    detail: PawPatternDetail | null
    failed?: boolean
  } | null>(null)

  const learnedCities = useMemo(() => {
    const cities = new Set<string>()
    for (const section of pawPatternSections) {
      if (section.patterns.some((entry) => isPatternLearned(progress, entry, allLearned))) {
        cities.add(section.city)
      }
    }
    return cities
  }, [progress, allLearned])

  const { value, city, upcomingLevel, picker } = useCollectionCity({
    learnedCities,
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

  const practicable = useMemo(
    () =>
      new Set(
        pawPatternSections
          .filter((section) => section.city === activeCity)
          .flatMap((section) => section.patterns)
          .filter((pattern) => canPractice(pattern, check))
          .map(({ pawId }) => pawId),
      ),
    [activeCity, check],
  )
  const particles = useMemo(() => readyParticles(particleEntries(particleRows, check)), [check])

  const added = useMemo(
    () =>
      allLearned
        ? []
        : pawPatternSections
            .flatMap((section) => section.patterns)
            .flatMap((entry) => {
              const session = addedPatternSession(progress, srs, entry)
              return session === null ? [] : [{ entry, session }]
            }),
    [allLearned, progress, srs],
  )

  useEffect(() => {
    if (!open) return
    let alive = true
    void loadPatternDetail(open)
      .then((result) => {
        if (!alive) return
        setLoaded({ id: open.id, detail: result })
        if (result?.examples.length) {
          audioService.preload(result.examples.map((ex) => ex.jp))
          if (autoAudio) audioService.play(result.examples[0]!.jp)
        }
      })
      .catch(() => {
        if (!alive) return
        setLoaded({ id: open.id, detail: null, failed: true })
      })
    return () => {
      alive = false
      audioService.stop()
    }
  }, [open, autoAudio])

  const detail = open && loaded?.id === open.id ? loaded.detail : null
  const loadFailed = open !== null && loaded?.id === open.id && loaded.failed === true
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
          if (!needle && added.some((item) => item.entry === entry)) return false
          const isLearned = isPatternLearned(progress, entry, allLearned)
          if (!showUpcoming && !needle && !isLearned) return false
          if (!needle) return true
          return (
            entry.title.toLowerCase().includes(needle) ||
            (uses[entry.id]?.[locale].toLowerCase().includes(needle) ?? false) ||
            entry.reason.id.toLowerCase().includes(needle) ||
            entry.reason.en.toLowerCase().includes(needle) ||
            pawTitle.toLowerCase().includes(needle) ||
            `paw ${entry.pawNumber}`.includes(needle)
          )
        })
        return { ...section, pawTitle, matched }
      })
      .filter((section) => section.matched.length > 0)
  }, [activeCity, allLearned, locale, needle, progress, showUpcoming, added])

  const upcomingCount = Math.max(0, total - learned)
  const filtering = !needle && upcomingCount > 0

  return (
    <div className={styles.board}>
      <section className={styles.hero}>
        <CollectionPicker {...picker} />
        {!upcomingLevel && (
          <>
            {(practicable.size > 0 || particles.length > 0) && (
              <DrillGrid>
                {practicable.size > 0 && (
                  <DrillTile
                    icon="pattern"
                    title={t.patterns.drill}
                    wide={particles.length === 0}
                    onClick={() => go(`/ulangan/pola?kota=${activeCity}`)}
                  />
                )}
                {particles.length > 0 && (
                  <DrillTile
                    icon="puzzle"
                    title={t.patterns.particles}
                    wide={practicable.size === 0}
                    onClick={() => setPickingParticle(true)}
                  />
                )}
              </DrillGrid>
            )}
            <div className={styles.controls}>
              <div className={styles.searchWrap}>
                <input
                  type="search"
                  className={cx(styles.searchInput, query && styles.searchInputHasClear)}
                  value={query}
                  aria-label={t.patterns.searchLabel}
                  placeholder={
                    filtering ? t.patterns.searchPlaceholderShort : t.patterns.searchPlaceholder
                  }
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
              {!filtering && (
                <span className={styles.total}>
                  <span aria-hidden="true">
                    {learned}/{total}
                  </span>
                  <span className="sr-only">{t.patterns.count(learned, total)}</span>
                </span>
              )}
              {filtering && (
                <div
                  className={styles.filterGroup}
                  role="radiogroup"
                  aria-label={t.patterns.filterLabel}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!showUpcoming}
                    className={cx(styles.filterPill, !showUpcoming && styles.filterPillActive)}
                    onClick={() => setShowUpcoming(false)}
                  >
                    {`${t.patterns.filterLearned} ${learned}`}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={showUpcoming}
                    className={cx(styles.filterPill, showUpcoming && styles.filterPillActive)}
                    onClick={() => setShowUpcoming(true)}
                  >
                    {`${t.patterns.filterAll} ${total}`}
                  </button>
                </div>
              )}
            </div>
            <p className={styles.legend}>{withJp(t.patterns.legend)}</p>
          </>
        )}
      </section>

      {!needle && added.length > 0 && (
        <section className={styles.pawCard} aria-labelledby="pat-new">
          <header className={styles.pawHead}>
            <h2 id="pat-new" className={styles.sectionTitle}>
              {t.teach.newPattern}
            </h2>
          </header>
          <ul className={styles.rows}>
            {added.map(({ entry, session }) => (
              <li key={entry.id} className={styles.rowItem}>
                <button
                  type="button"
                  className={styles.row}
                  onClick={() =>
                    navigate(`/pelajaran/${entry.pawId}?langkah=${entry.stepKey}&sesi=${session}`)
                  }
                >
                  <span className={styles.rowMain}>
                    <span className={styles.use}>{(uses[entry.id] ?? entry.reason)[locale]}</span>
                    <Jp className={styles.formula}>{entry.title}</Jp>
                  </span>
                  <span className={styles.rowEnd} aria-hidden="true">
                    <Icon name="chevronRight" size={18} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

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
                className={styles.pawCard}
                aria-labelledby={`pat-${section.pawId}`}
              >
                <header className={styles.pawHead}>
                  <div className={styles.pawHeadMain}>
                    <span className={styles.pawBadge}>Paw {section.number}</span>
                    <h2 id={`pat-${section.pawId}`} className={styles.sectionTitle}>
                      {section.pawTitle}
                    </h2>
                  </div>
                  {practicable.has(section.pawId) && (
                    <button
                      type="button"
                      className={styles.pawDrill}
                      aria-label={t.patterns.drillPaw(section.number)}
                      onClick={() => go(`/ulangan/pola?paw=${section.pawId}`)}
                    >
                      {t.kana.practiceTitle}
                    </button>
                  )}
                </header>
                <ul className={styles.rows}>
                  {section.matched.map((entry) => {
                    const done = isPatternLearned(progress, entry, allLearned)
                    return (
                      <li key={entry.id} className={styles.rowItem}>
                        <button
                          type="button"
                          className={cx(styles.row, !done && styles.rowLocked)}
                          onClick={() =>
                            ownsPattern(entry, check)
                              ? setOpen(entry)
                              : navigate(`/pelajaran/${entry.pawId}`)
                          }
                        >
                          <span className={styles.rowMain}>
                            <span className={styles.use}>
                              {(uses[entry.id] ?? entry.reason)[locale]}
                            </span>
                            <Jp className={styles.formula}>{entry.title}</Jp>
                          </span>
                          <span className={styles.rowEnd} aria-hidden="true">
                            <Icon
                              name={done && ownsPattern(entry, check) ? 'chevronRight' : 'lock'}
                              size={18}
                            />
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

      <ParticleSheet
        open={pickingParticle}
        ready={particles}
        onPick={(particle) => {
          setPickingParticle(false)
          go(`/ulangan/pola?partikel=${encodeURIComponent(particle)}`)
        }}
        onClose={() => setPickingParticle(false)}
      />
      {guestPrompt}

      <BottomSheet
        open={open !== null}
        onClose={() => {
          if (loaded?.failed) setLoaded(null)
          setOpen(null)
        }}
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
            <div className={styles.formulaHero}>
              <span className={styles.originPill}>
                Paw {open.pawNumber}, {city?.name ?? open.city}
              </span>
              <Jp className={styles.heroFormula}>{open.title}</Jp>
              {uses[open.id] && <p className={styles.useNote}>{uses[open.id]![locale]}</p>}
            </div>
            {detail?.body?.[locale] ? (
              <PatternBody body={detail.body[locale]} />
            ) : (
              <p className={styles.detailBody}>{open.reason[locale]}</p>
            )}
            {loading && <p className={page.small}>{t.patterns.loadingExamples}</p>}
            {loadFailed && (
              <p role="alert" className={page.small}>
                {t.common.loadFailed}
              </p>
            )}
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
