import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { Button, Icon, IconButton, Paw } from '@/components/ui'
import { ListenButton } from '@/components/exercises/ListenButton'
import { hasKanji, tokenize, type Gloss, type Segment } from '@/domain/hints'
import { wordSound } from '@/domain/itemSound'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import {
  letterAddressee,
  letterSpeaker,
  spokenSentence,
  type LetterPara,
  type LetterScript,
} from '@/domain/letters'
import { useAppState } from '@/hooks/useAppState'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { useCatName } from '@/hooks/useMascot'
import { alignJukugoRuby } from '@/lib/alignJukugoRuby'
import { cx } from '@/lib/cx'
import { useNativeBack } from '@/lib/nativeBack'
import { audioService, progressService } from '@/services'
import { course, displayGlossary, itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { allUnits } from '@/domain/courseView'
import { cityOfStage, citiesOf } from '@/domain/city'
import type { SrsItem } from '@/domain/srs'
import { t } from '@/strings'
import { useViewport } from '@/hooks/useLayoutScale'
import { CityStamp } from './CityStamp'
import { LetterScene } from './LetterScene'
import styles from './Letter.module.css'
import { cssRect } from '@/lib/zoom'

const NAME = '{nama}'
const SENTENCE = /[^。？！]+[。？！]?/g
const TERMINATOR = /[。？！]/g

interface PopState {
  /** Kunci kata yang terbuka: lembar, paragraf, dan urutan kata. */
  key: string
  segment: Segment
  left: number
  top: number
  arrow: number
  below: boolean
}

const senderName = (letter: LetterScript) =>
  letter.sender === 'bersama' ? t.letters.together : t.mascots[letter.sender].name

function originOf(itemId: string): string | null {
  const unit = allUnits(course).find((candidate) => candidate.items.includes(itemId))
  if (!unit) return null
  const stage = course.stages.find((candidate) => candidate.id === unit.stage)
  if (!stage) return null
  const city = citiesOf(course).find((candidate) => candidate.id === cityOfStage(course, stage))
  return t.letters.origin(city?.name ?? '', unit.code)
}

/** Kata berkanji dengan furigana di atasnya; yang tidak berkanji tampil biasa. */
function Word({ segment }: { segment: Segment }) {
  const isKanjiLearned = useKanjiLearned()
  const reading = segment.gloss?.kana
  if (!reading || !hasKanji(segment.text)) return <KanjiRuby text={segment.text} />
  return (
    <>
      {unreadKanjiParts(segment, isKanjiLearned).map((part, index) => {
        if (!part.reading) return <span key={index}>{part.text}</span>
        const spans = part.spans ?? [{ text: part.text, reading: part.reading }]
        return (
          <span key={index} className={styles.rubyUnit}>
            <ruby data-furigana data-jukugo={spans.length > 1 ? 'true' : undefined}>
              <span data-ruby-base>
                {spans.map((span, spanIndex) => (
                  <span key={spanIndex} data-ruby-char>
                    {span.text}
                  </span>
                ))}
              </span>
              <rt>
                <span data-ruby-track>
                  {spans.map((span, spanIndex) => (
                    <span key={spanIndex} data-ruby-part>
                      {span.reading}
                    </span>
                  ))}
                </span>
              </rt>
            </ruby>
          </span>
        )
      })}
    </>
  )
}

/**
 * Waktu baca bersih sejak kartu tampil, tanpa waktu saat `paused` (popover arti terbuka) dan saat
 * halaman tersembunyi. Mengembalikan fungsi yang menghitung waktunya sekarang.
 */
function useReadClock(paused: boolean): () => number {
  const [hidden, setHidden] = useState(() => document.hidden)
  const [start] = useState(() => Date.now())
  const clock = useRef({ start, idle: 0, since: null as number | null })
  useEffect(() => {
    const sync = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  const stopped = paused || hidden
  useEffect(() => {
    const state = clock.current
    const now = Date.now()
    if (stopped && state.since === null) state.since = now
    else if (!stopped && state.since !== null) {
      state.idle += now - state.since
      state.since = null
    }
  }, [stopped])
  return () => {
    const state = clock.current
    const now = Date.now()
    return Math.max(
      0,
      now - state.start - state.idle - (state.since === null ? 0 : now - state.since),
    )
  }
}

export type SavedWord = { item: SrsItem | null; word: SrsItem | null }

interface LetterReaderProps {
  letter: LetterScript
  /** Menutup surat tanpa menyelesaikannya (tombol tutup). */
  onClose: () => void
  /** Ketuk Selesai membaca di lembar terakhir, dengan waktu baca bersih dan jumlah kata yang disimpan. */
  onDoneReading: (info: { readMs: number; saved: number }) => void
  /** Mulai dari lembar ini (baca lagi dari soal paham membuka lembar terakhir). */
  initialSheet?: number
  /** Teks tombol di lembar terakhir; bawaannya Selesai membaca. */
  doneLabel?: string
  /** Kartu membesar dari tengah setelah amplop dibuka (gerak yang terdaftar di Keputusan bagian 10). */
  entrance?: 'unfold'
  /** Kata yang sudah disimpan pada sesi baca yang sama (tetap terjaga saat membaca ulang dari soal). */
  saved?: ReadonlyMap<string, SavedWord>
  onSavedChange?: (next: ReadonlyMap<string, SavedWord>) => void
}

/** Pembaca surat: kertas dengan pita pengirim, lembar yang digeser, dan arti ketuk dengan Simpan. */
export function LetterReader({
  letter,
  onClose,
  onDoneReading,
  initialSheet = 0,
  doneLabel,
  entrance,
  saved: controlledSaved,
  onSavedChange,
}: LetterReaderProps) {
  const { user, srs } = useAppState()
  const catName = letterAddressee(useCatName(), letter.sender, user?.displayName ?? undefined)
  const autoAudio = user?.settings.autoAudio ?? true
  // Desktop punya ruang untuk seluruh surat, jadi lembarnya disatukan.
  const { desktop } = useViewport()
  const sheets = useMemo(
    () => (desktop ? [{ paras: letter.sheets.flatMap((entry) => entry.paras) }] : letter.sheets),
    [desktop, letter.sheets],
  )
  const [openSheet, setSheetIndex] = useState(() =>
    Math.min(Math.max(initialSheet, 0), sheets.length - 1),
  )
  const [direction, setDirection] = useState(1)
  const [turned, setTurned] = useState(false)
  const [pop, setPop] = useState<PopState | null>(null)
  /** Kata yang disimpan selama surat terbuka, dengan keadaan SRS sebelumnya untuk pembatalan. */
  const [localSaved, setLocalSaved] = useState<ReadonlyMap<string, SavedWord>>(() => new Map())
  const saved = controlledSaved ?? localSaved
  const setSaved = onSavedChange ?? setLocalSaved
  const wrap = useRef<HTMLDivElement>(null)
  const popover = useRef<HTMLDivElement>(null)
  const wordTrigger = useRef<HTMLElement | null>(null)
  const text = useRef<HTMLDivElement>(null)
  const swipe = useRef<number | null>(null)
  const [ruleShift, setRuleShift] = useState<number | null>(null)
  const readMs = useReadClock(pop !== null)

  const total = sheets.length
  const sheetIndex = Math.min(openSheet, total - 1)
  const sheet = sheets[sheetIndex]
  const sentences = useMemo(
    () =>
      (sheet?.paras ?? []).flatMap((para: LetterPara, paraIndex: number) =>
        para.kind !== 'body'
          ? []
          : (para.jp.match(SENTENCE) ?? []).map((jp, index) => ({ paraIndex, index, jp })),
      ),
    [sheet],
  )
  // Dengar: kalimat di lembar ini diputar satu per satu dengan suara pengirim. Kalimat yang memuat {nama} dan pembuka
  // tidak punya rekaman, jadi dilompati. `hear` adalah urutan kalimat yang sedang dibacakan.
  const [hear, setHear] = useState<number | null>(() =>
    autoAudio && sentences.length > 0 ? 0 : null,
  )
  const speaker = letterSpeaker(letter)
  const last = sheetIndex === total - 1
  const name = senderName(letter)
  const newIds = useMemo(() => new Set(letter.newItems), [letter.newItems])
  const place = t.letters.places[letter.place] ?? letter.place

  // Kata baru surat tidak ada di kamus pelajaran. Pembuka (へ) dan penutup (より) dipakai khusus di
  // baris pembuka dan tanda tangan; di isi surat へ tetap berarti "ke".
  const dictionaries = useMemo(() => {
    const body = new Map(displayGlossary)
    const framed = new Map(displayGlossary)
    for (const id of letter.newItems) {
      const item = itemsById[id]
      if (!item) continue
      const gloss: Gloss = {
        romaji: item.romaji ?? '',
        meaning: item.meaning ?? '',
        id: item.id,
        ...(item.kana && item.kana !== item.jp ? { kana: item.kana } : {}),
      }
      framed.set(item.jp, gloss)
      if (!displayGlossary.has(item.jp)) body.set(item.jp, gloss)
    }
    return { body, framed }
  }, [letter.newItems])

  const tokens = useMemo(
    () =>
      sheet?.paras.map((para: LetterPara) =>
        tokenize(
          para.jp.replaceAll(NAME, catName),
          para.kind === 'body' ? dictionaries.body : dictionaries.framed,
        ),
      ) ?? [],
    [sheet, catName, dictionaries],
  )

  // Garis tulis diletakkan 1,5 px di bawah dasar huruf, dihitung dari dasar huruf yang sebenarnya.
  useLayoutEffect(() => {
    const probe = text.current?.querySelector<HTMLElement>('[data-probe]')
    const box = text.current
    if (!probe || !box) return
    let cancelled = false
    const run = () => {
      if (cancelled) return
      alignJukugoRuby(box)
      const baseline = cssRect(probe).bottom - cssRect(box).top
      const lineHeight = parseFloat(getComputedStyle(box).lineHeight)
      setRuleShift(Math.round((baseline - lineHeight + 3) * 10) / 10)
    }
    run()
    const observer = new ResizeObserver(run)
    observer.observe(box)
    void document.fonts.ready.then(run)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [sheetIndex, catName, srs.items])

  useNativeBack(onClose)
  useNativeBack(() => {
    setPop(null)
    wordTrigger.current?.focus({ preventScroll: true })
  }, pop !== null)

  useEffect(() => {
    if (!pop) return
    popover.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
    const close = (event: PointerEvent) => {
      const target = event.target as Element
      if (popover.current?.contains(target) || target.closest('[data-word]')) return
      setPop(null)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setPop(null)
      wordTrigger.current?.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', key)
    }
  }, [pop])

  useEffect(() => {
    if (hear === null) return
    const at = hear
    const current = sentences[at]
    if (!current) return
    let started = false
    let playTimer = 0
    const next = () => {
      window.clearTimeout(startTimer)
      window.clearTimeout(playTimer)
      if (at + 1 >= sentences.length) audioService.stop()
      setHear((value) => (value === at ? (at + 1 < sentences.length ? at + 1 : null) : value))
    }
    const markStarted = () => {
      if (started) return
      started = true
      window.clearTimeout(startTimer)
      // Batas pengaman baru berjalan sesudah suara benar-benar mulai agar kalimat panjang di jaringan lambat tidak terpotong.
      const maxDurationMs = Math.max(5000, 2500 + [...current.jp].length * 500)
      playTimer = window.setTimeout(next, maxDurationMs)
    }
    // Tunggu unduh/dekode cukup lama; jika kalimat pertama tak kunjung mulai (mis. AudioContext tersuspensi
    // saat muat langsung tanpa gesture), hentikan rapi supaya tombol Dengar tetap siap diketuk.
    const startTimer = window.setTimeout(() => {
      if (started) return
      if (at === 0) {
        audioService.stop()
        setHear((value) => (value === at ? null : value))
      } else {
        next()
      }
    }, 10_000)
    const off = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) markStarted()
      else if (started) next()
    })
    audioService.play(spokenSentence(current.jp), { speaker })
    if (audioService.isSpeaking()) markStarted()
    return () => {
      window.clearTimeout(startTimer)
      window.clearTimeout(playTimer)
      off()
    }
  }, [hear, sentences, speaker])

  useEffect(() => {
    if (sentences.length > 0)
      audioService.preload(sentences.map((entry) => ({ text: spokenSentence(entry.jp), speaker })))
  }, [sentences, speaker])

  useEffect(() => () => audioService.stop(), [])

  const toggleHear = () => {
    if (hear !== null) {
      audioService.stop()
      setHear(null)
    } else if (sentences.length > 0) setHear(0)
  }

  const go = (to: number) => {
    if (to < 0 || to >= total || to === sheetIndex) return
    audioService.stop()
    const nextHasBody = (sheets[to]?.paras ?? []).some(
      (para) => para.kind === 'body' && (para.jp.match(SENTENCE) ?? []).length > 0,
    )
    setHear(autoAudio && nextHasBody ? 0 : null)
    setDirection(to > sheetIndex ? 1 : -1)
    setTurned(true)
    setPop(null)
    setSheetIndex(to)
  }

  const openWord = (key: string, segment: Segment, element: HTMLElement) => {
    wordTrigger.current = element
    if (pop?.key === key) {
      setPop(null)
      return
    }
    if (!wrap.current) return
    if (segment.gloss && hear !== null) {
      setHear(null)
      if (!autoAudio) audioService.stop()
    }
    if (autoAudio && segment.gloss) {
      const sound = wordSound(segment.text, segment.gloss.kana)
      audioService.play(sound.text, sound)
    }
    const holder = cssRect(wrap.current)
    const rect = cssRect(element)
    const width = 236
    const center = rect.left + rect.width / 2 - holder.left
    const left = Math.min(Math.max(center - width / 2, 8), holder.width - width - 8)
    const below = rect.top - holder.top < 150
    setPop({
      key,
      segment,
      left,
      top: below ? rect.bottom - holder.top + 10 : rect.top - holder.top - 10,
      arrow: Math.min(Math.max(center - left, 16), width - 16),
      below,
    })
  }

  const toggleSave = (id: string) => {
    const next = new Map(saved)
    const previous = saved.get(id)
    if (previous) {
      void progressService.restoreWord(id, previous.item, previous.word)
      next.delete(id)
    } else {
      next.set(id, { item: srs.items[id] ?? null, word: srs.words?.[id] ?? null })
      void progressService.saveWord(id)
    }
    setSaved(next)
  }

  const onPointerDown = (event: ReactPointerEvent) => {
    swipe.current = event.clientX
  }
  const onPointerUp = (event: ReactPointerEvent) => {
    if (swipe.current === null) return
    const dx = event.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > 56) go(sheetIndex + (dx < 0 ? 1 : -1))
  }

  const popGloss = pop?.segment.gloss
  const popId = popGloss?.id
  const popIsNew = popId !== undefined && newIds.has(popId)
  const popOrigin = popId && !popIsNew ? originOf(popId) : null
  const popSaveable = popId !== undefined
  const popSaved = popId !== undefined && saved.has(popId)

  return (
    <div
      className={cx(styles.card, entrance === 'unfold' && styles.unfold)}
      role="dialog"
      aria-label={t.letters.from(name)}
    >
      <div className={styles.head}>
        <IconButton icon="close" label={t.common.close} onClick={onClose} />
        <div className={styles.who}>
          <b>
            {t.letters.from(name)}
            {letter.sender !== 'bersama' && `, ${place}`}
          </b>
          <div className={styles.dots} role="group" hidden={total < 2}>
            {sheets.map((_, index) => (
              <button
                key={index}
                type="button"
                className={styles.dot}
                aria-label={t.letters.sheetDot(index + 1)}
                aria-current={index === sheetIndex ? 'true' : undefined}
                onClick={() => go(index)}
              />
            ))}
          </div>
        </div>
        {sentences.length > 0 && (
          <ListenButton
            text=""
            label={hear === null ? t.letters.listen : t.letters.stopListening}
            playing={hear !== null}
            onPlay={toggleHear}
            required
          />
        )}
        {sentences.length === 0 && <span className={styles.headSpacer} />}
      </div>

      <div className={styles.paperWrap} ref={wrap}>
        <div
          className={styles.paper}
          data-letter-paper
          data-paper={letter.paper}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          <div key={sheetIndex} className={styles.sheetBody} onScroll={() => setPop(null)}>
            <div
              ref={text}
              lang="ja"
              className={cx(styles.text, turned && styles.pageIn)}
              style={
                {
                  '--from': `${direction * 24}px`,
                  ...(ruleShift === null ? {} : { '--rule-shift': `${ruleShift}px` }),
                } as CSSProperties
              }
            >
              {sheetIndex === 0 && <CityStamp place={letter.place} className={styles.stamp} />}
              {sheet?.paras.map((para, paraIndex) => (
                <p
                  key={paraIndex}
                  className={
                    para.kind === 'to'
                      ? styles.toLine
                      : para.kind === 'from'
                        ? styles.fromLine
                        : undefined
                  }
                >
                  {paraIndex === 0 && (
                    <span data-probe className={styles.probe} aria-hidden="true" />
                  )}
                  {tokens[paraIndex]?.map((segment, segIndex, all) => {
                    const gloss = segment.gloss
                    const before = all
                      .slice(0, segIndex)
                      .reduce((sum, item) => sum + (item.text.match(TERMINATOR)?.length ?? 0), 0)
                    const heard =
                      hear !== null &&
                      sentences[hear]?.paraIndex === paraIndex &&
                      sentences[hear]?.index === before
                    if (!gloss)
                      return (
                        <span key={segIndex} className={heard ? styles.heard : undefined}>
                          {segment.text}
                        </span>
                      )
                    const key = `${sheetIndex}-${paraIndex}-${segIndex}`
                    const isNew = gloss.id !== undefined && newIds.has(gloss.id)
                    const isSaved = gloss.id !== undefined && saved.has(gloss.id)
                    return (
                      <span
                        key={segIndex}
                        role="button"
                        tabIndex={0}
                        data-word
                        className={cx(
                          styles.w,
                          isNew && styles.wNew,
                          isSaved && styles.wSaved,
                          heard && styles.heard,
                          pop?.key === key && styles.wOn,
                        )}
                        aria-expanded={pop?.key === key}
                        onClick={(event) => openWord(key, segment, event.currentTarget)}
                        onKeyDown={(event) => {
                          if (event.key !== 'Enter' && event.key !== ' ') return
                          event.preventDefault()
                          openWord(key, segment, event.currentTarget)
                        }}
                      >
                        <Word segment={segment} />
                      </span>
                    )
                  })}
                  {para.kind === 'from' && (
                    <span className={styles.hanko} aria-hidden="true">
                      <Paw size={20} />
                    </span>
                  )}
                </p>
              ))}
            </div>
            <LetterScene letter={letter} />
          </div>
        </div>

        {pop && popGloss && (
          <div
            ref={popover}
            role="dialog"
            lang={localeService.locale}
            aria-label={pop.segment.text}
            className={cx(styles.pop, pop.below ? styles.popBelow : styles.popAbove)}
            style={
              {
                left: pop.left,
                top: pop.top,
                '--ax': `${pop.arrow}px`,
              } as CSSProperties
            }
          >
            <div className={styles.popHead}>
              <span lang="ja" className={styles.popJp}>
                <Word segment={pop.segment} />
              </span>
              {popGloss.kana && hasKanji(pop.segment.text) && (
                <span lang="ja" className={styles.popReading}>
                  {popGloss.kana}
                </span>
              )}
            </div>
            <p className={styles.popMean}>{popGloss.meaning}</p>
            <div className={styles.popKind}>
              {popIsNew ? (
                <span className={cx(styles.chip, styles.chipNew)}>{t.letters.newWord}</span>
              ) : popOrigin ? (
                <span className={cx(styles.chip, styles.chipKnown)}>{popOrigin}</span>
              ) : null}
            </div>
            <div className={styles.popActs}>
              <ListenButton
                text={wordSound(pop.segment.text, popGloss.kana).text}
                options={wordSound(pop.segment.text, popGloss.kana)}
                label={t.letters.listenWord}
                required
              />
              {popSaveable && popId && (
                <button
                  type="button"
                  className={styles.mini}
                  aria-pressed={popSaved}
                  onClick={() => toggleSave(popId)}
                >
                  <Icon name={popSaved ? 'check' : 'star'} size={18} />
                  {popSaved ? t.letters.saved : t.letters.save}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className={styles.foot}>
        <Button
          block
          onClick={() =>
            last ? onDoneReading({ readMs: readMs(), saved: saved.size }) : go(sheetIndex + 1)
          }
        >
          {last ? (doneLabel ?? t.letters.doneReading) : t.letters.next}
        </Button>
      </div>
    </div>
  )
}
