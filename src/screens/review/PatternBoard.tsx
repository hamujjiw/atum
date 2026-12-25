import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import page from '@/components/app/Page.module.css'
import { HintText } from '@/components/exercises/HintText'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import jpStyles from '@/components/ui/Jp.module.css'
import { hasKanji, tokenize } from '@/domain/hints'
import {
  isPatternLearned,
  loadPatternDetail,
  pawPatternCount,
  pawPatternSections,
  type PawPattern,
  type PawPatternDetail,
} from '@/domain/pawPatterns'
import type { PawMapCity } from '@/domain/pawMap'
import { usePaidLock } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { useDevicePref } from '@/hooks/useDevicePref'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { observeJukugoRuby, rubyScopeOf } from '@/lib/alignJukugoRuby'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { displayGlossary } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import patternUses from '../../../content/pattern-uses.json' with { type: 'json' }
import styles from './PatternBoard.module.css'

const uses = patternUses as Record<string, { id: string; en: string } | undefined>

const JP_RUN = /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー〜]+)/u

function withJp(text: string) {
  return text.split(JP_RUN).map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
}

function renderRuby(spans: readonly { text: string; reading: string }[]) {
  return (
    <ruby
      className={jpStyles.annotation}
      data-furigana
      data-jukugo={spans.length > 1 ? 'true' : undefined}
    >
      <span className={jpStyles.rubyBase} data-ruby-base>
        {spans.map((span, index) => (
          <span key={index} data-ruby-char>
            {span.text}
          </span>
        ))}
      </span>
      <rt>
        <span className={jpStyles.rtTrack} data-ruby-track>
          {spans.map((span, index) => (
            <span key={index} data-ruby-part>
              {span.reading}
            </span>
          ))}
        </span>
      </rt>
    </ruby>
  )
}

/**
 * Tentukan furigana dari teks utuh tanpa tanda `[ ]` terlebih dahulu agar batas sorotan tidak memotong
 * bentuk konjugasi (mis. `来[ればよかった]` tetap membaca `来` sebagai `く`, bukan `き`).
 */
function MarkedJp({ text }: { text: string }) {
  const isKanjiLearned = useKanjiLearned()
  const root = useRef<HTMLSpanElement>(null)
  const { plain, markedAt } = useMemo(() => {
    const flags: boolean[] = []
    let out = ''
    let inMark = false
    for (const ch of text) {
      if (ch === '[') {
        inMark = true
        continue
      }
      if (ch === ']') {
        inMark = false
        continue
      }
      out += ch
      flags.push(inMark)
    }
    return { plain: out, markedAt: flags }
  }, [text])

  useLayoutEffect(() => {
    const node = root.current
    if (!node || !hasKanji(plain)) return
    return observeJukugoRuby(rubyScopeOf(node))
  }, [text, plain, isKanjiLearned])

  const grouped = useMemo(() => {
    const segments = hasKanji(plain) ? tokenize(plain, displayGlossary) : [{ text: plain }]
    const atoms: { key: string; node: ReactNode; hi: boolean }[] = []
    let pos = 0
    const pushPlain = (keyPrefix: string, slice: string) => {
      const chars = [...slice]
      let start = 0
      while (start < chars.length) {
        const hi = Boolean(markedAt[pos + start])
        let end = start + 1
        while (end < chars.length && Boolean(markedAt[pos + end]) === hi) end++
        atoms.push({ key: `${keyPrefix}-${start}`, hi, node: chars.slice(start, end).join('') })
        start = end
      }
      pos += chars.length
    }
    segments.forEach((segment, sIdx) => {
      if (!hasKanji(segment.text)) {
        pushPlain(String(sIdx), segment.text)
        return
      }
      unreadKanjiParts(segment, isKanjiLearned).forEach((part, pIdx) => {
        if (!part.reading) {
          pushPlain(`${sIdx}-${pIdx}`, part.text)
          return
        }
        const spans = part.spans ?? [{ text: part.text, reading: part.reading }]
        const totalLen = [...part.text].length
        const flags = markedAt.slice(pos, pos + totalLen)
        const uniform = flags.every((flag) => flag === flags[0])
        if (uniform || spans.length === 1) {
          atoms.push({
            key: `${sIdx}-${pIdx}`,
            hi: flags.some(Boolean),
            node: renderRuby(spans),
          })
          pos += totalLen
          return
        }
        spans.forEach((span, spIdx) => {
          const spanLen = [...span.text].length
          const hi = markedAt.slice(pos, pos + spanLen).some(Boolean)
          atoms.push({
            key: `${sIdx}-${pIdx}-${spIdx}`,
            hi,
            node: renderRuby([span]),
          })
          pos += spanLen
        })
      })
    })
    const out: ReactNode[] = []
    let i = 0
    while (i < atoms.length) {
      const hi = atoms[i]!.hi
      const run: ReactNode[] = []
      while (i < atoms.length && atoms[i]!.hi === hi) {
        run.push(<Fragment key={atoms[i]!.key}>{atoms[i]!.node}</Fragment>)
        i++
      }
      out.push(hi ? <mark key={`g-${i}`}>{run}</mark> : <Fragment key={`g-${i}`}>{run}</Fragment>)
    }
    return out
  }, [plain, markedAt, isKanjiLearned])

  return (
    <span ref={root} lang="ja">
      <Jp>{grouped}</Jp>
    </span>
  )
}

function PatternBody({ body }: { body: string }) {
  const lines = body.split('\n').filter((line) => line.trim().length > 0)
  if (lines.length === 0) return null
  return (
    <div className={styles.rules}>
      {lines.map((line, index) => {
        const match = /^([^:]*):\s*(.+)$/.exec(line)
        const [, label = '', value = ''] = match ?? []
        const arrow = /^(.+?)\s*→\s*(.+)$/.exec(value)
        if (!match || (!arrow && /[A-Za-z]/.test(value))) {
          return (
            <p key={index} className={styles.detailBody}>
              {withJp(line.replace(/\[(.+?)\]/g, '$1'))}
            </p>
          )
        }
        let shown = <MarkedJp text={value} />
        if (arrow) {
          const [, from = '', to = ''] = arrow
          let same = 0
          while (same < from.length && from[same] === to[same]) same++
          const tail = to.includes('[')
            ? to
            : same < to.length
              ? `${to.slice(0, same)}[${to.slice(same)}]`
              : to
          shown = (
            <>
              <MarkedJp text={from.replace(/[[\]]/g, '')} />
              <Icon name="chevronRight" size={16} strokeWidth={3} />
              <MarkedJp text={tail} />
            </>
          )
        }
        return (
          <dl key={index} className={styles.ruleRow}>
            <dt>{withJp(label)}</dt>
            <dd>{shown}</dd>
          </dl>
        )
      })}
    </div>
  )
}

/**
 * Rangkuman pola tata bahasa yang sudah dipelajari di dalam Tab Ulangan:
 * dikelompokkan per kota dan Paw, dapat dicari, dengan lembar detail berisi rumus, penjelasan,
 * contoh kalimat bersuara, dan pintasan membuka Paw sumbernya.
 */
export function PatternBoard() {
  const navigate = useNavigate()
  const { user, progress } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const admin = useAdmin()
  const { canBrowse } = usePaidLock()
  const [adminAllLearned] = useDevicePref('adminAllLearned')
  const allLearned = admin && adminAllLearned
  const [query, setQuery] = useState('')
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [open, setOpen] = useState<PawPattern | null>(null)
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
  }, [activeCity, allLearned, locale, needle, progress, showUpcoming])

  const upcomingCount = Math.max(0, total - learned)
  const filtering = !needle && upcomingCount > 0

  return (
    <div className={styles.board}>
      <section className={styles.hero}>
        <CollectionPicker {...picker} />
        {!upcomingLevel && (
          <>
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
                            done || canBrowse(entry.pawId)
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
