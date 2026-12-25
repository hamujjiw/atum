import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { isTranslateOrder, type OrderQuestion } from '@/domain/content'
import { JP_TOKEN, capitalFirst, properNames, tileCase, trailingMark } from '@/domain/layoutScale'
import { shuffle } from '@/domain/shuffle'
import { useChoiceSize, useChoiceSizes, useShortScreen, useViewport } from '@/hooks/useLayoutScale'
import { hasKanji } from '@/domain/hints'
import { displayGlossary, sentenceTiles, tileSpeech } from '@/services/local/contentService'
import { useAid, useReading } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings'
import { HintText } from './HintText'
import { Utterance } from './Utterance'
import styles from './Exercises.module.css'
import { cssRect } from '@/lib/zoom'

interface OrderExerciseProps {
  question: OrderQuestion
  checked: boolean
  /** Jawaban sudah diperiksa dan benar: ubin memantul bergelombang lalu berubah hijau. */
  correct?: boolean
  /** Jawaban salah di HP pendek dan desktop: sembunyikan bank ubin agar susunan jawaban tetap terlihat di atas lembar koreksi. */
  reviewingCorrection?: boolean
  picked: number[]
  onChange: (picked: number[], words: string[]) => void
  autoAudio: boolean
  muteChoiceAudio?: boolean
  newIds?: string[]
  openIds?: string[]
  intro?: ReactNode
}

/** Baris ubin di sebuah wadah, dari posisi atas ubin yang berbeda. */
const rowsOf = (box: HTMLElement) =>
  new Set([...box.querySelectorAll('button')].map((tile) => tile.offsetTop)).size

/**
 * Soal susun yang panjang tetap muat tanpa gulir. Hanya kalau halaman melebihi layar: bekas ubin yang sudah terpakai
 * dilepas begitu jawabannya melewati garis yang disediakan, lalu area kosong, kucing, dan jaraknya dirapatkan. Sesudah
 * ubin pertama dipilih, rapat bertahan (`kept`) supaya layar tidak berubah-ubah di tiap ketukan. Hasilnya: rapat.
 */
function fitToScreen(area: HTMLElement, tray: HTMLElement, review: boolean, kept: boolean) {
  const page = document.documentElement
  // Halaman pemeriksa menumpuk ratusan soal, tidak ada yang bisa dimuatkan.
  if (page.scrollHeight > 3 * page.clientHeight) return kept
  const over = () => page.scrollHeight > page.clientHeight
  const apply = (fit?: 'tight' | 'review' | 'least') => {
    if (fit) area.dataset.fit = fit
    else delete area.dataset.fit
    delete tray.dataset.fit
    if (over() && rowsOf(area) > (fit ? 1 : 2)) tray.dataset.fit = 'left'
    return !over()
  }
  if (apply(kept ? 'tight' : undefined)) return kept
  if (!kept && apply('tight')) return true
  if (review && !apply('review')) apply('least')
  return true
}

export function OrderExercise({
  question,
  checked,
  correct = false,
  reviewingCorrection = false,
  picked,
  onChange,
  autoAudio,
  muteChoiceAudio = false,
  newIds = [],
  openIds = [],
  intro,
}: OrderExerciseProps) {
  const bank = useMemo(() => {
    const tiles = [...question.tokens, ...(question.distractors ?? [])]
    return isTranslateOrder(question)
      ? tiles.sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }))
      : shuffle(tiles)
  }, [question])
  const { audio } = useAid()
  const short = useShortScreen()
  const { column, desktop } = useViewport()
  const review = reviewingCorrection && (short || desktop) && checked && !correct
  const reading = useReading()
  const { prompt } = question
  const translating = isTranslateOrder(question)
  // Ukuran tiap ubin Jepang dari panjang tekstnya sendiri (Pedoman bagian 4); ubin Indonesia selalu 16 px.
  const tileTexts = translating ? [] : bank
  const tileSizeOf = useChoiceSizes('bank', tileTexts, column - 28)
  const tileSize = useChoiceSize('bank', tileTexts, column - 28)
  // Tinggi ubin tetap (huruf + bacaan + padding + garis), supaya setiap ubin duduk tepat di garis jawabannya.
  const rubied = reading.romaji || bank.some((token) => hasKanji(token))
  // HP pendek (tinggi ≤ 720 px) memakai padding vertikal lebih tipis supaya bank 4 baris muat di atas tombol Periksa.
  const compact = typeof window !== 'undefined' && window.matchMedia('(max-height: 720px)').matches
  const tileHeight = translating
    ? 44
    : Math.max(44, Math.ceil(tileSize * 1.3) + (rubied ? 15 : 0) + (compact ? 8 : 16))
  // Ubin Indonesia berhuruf kecil kecuali nama diri; tanda baca akhir yang hanya ada di satu ubin Jepang pindah
  // ke garis jawaban. Hanya tampilan: nilai ubin dan penilaian tidak berubah (Pedoman bagian 7).
  const names = useMemo(
    () => properNames(question.tokens, question.distractors),
    [question.tokens, question.distractors],
  )
  const endMark = useMemo(() => (translating ? null : trailingMark(bank)), [translating, bank])
  // Furigana dan bunyi ubin dibaca dari kalimat jawaban utuh (人 di 五人 dibaca にん).
  const tileWords = useMemo(
    () => (translating ? displayGlossary : sentenceTiles(question.tokens)),
    [translating, question.tokens],
  )
  const sentence = 'jp' in prompt ? (prompt.audioText ?? prompt.jp) : null

  useEffect(() => {
    if (sentence && autoAudio && audio) audioService.play(sentence)
    return () => audioService.stop()
  }, [question.id, sentence, autoAudio, audio])

  // Ubin terbang (FLIP): posisi semua ubin dicatat sebelum berpindah, lalu setiap ubin yang tempatnya
  // berubah digerakkan dari posisi lama ke posisi barunya dan mendarat dengan pantulan kecil.
  const tiles = useRef(new Map<string, HTMLButtonElement>())
  const before = useRef<Map<string, DOMRect> | null>(null)
  const lastPicked = useRef(picked)
  const areaRef = useRef<HTMLDivElement>(null)
  const bankRef = useRef<HTMLDivElement>(null)
  const fitted = useRef({ bank, tight: false })

  // Sebelum gerak ubin di bawah, supaya posisi akhirnya sudah benar.
  useLayoutEffect(() => {
    const area = areaRef.current
    const tray = bankRef.current
    if (!area || !tray) return
    if (fitted.current.bank !== bank) fitted.current = { bank, tight: false }
    const state = fitted.current
    const kept = state.tight && (picked.length > 0 || checked)
    const fit = () => {
      const tight = fitToScreen(area, tray, review, kept)
      if (!checked) state.tight = tight
    }
    fit()
    // Furigana yang dimuat belakangan melebarkan ubin, dan lembar umpan balik berubah tinggi, tanpa render ulang di sini.
    let frame = 0
    const watch = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    })
    for (let box: Element | null = tray; box && box !== document.body; box = box.parentElement)
      for (const part of box.parentElement?.children ?? []) watch.observe(part)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [bank, picked, checked, review, column, short, tileHeight])

  useLayoutEffect(() => {
    const rects = before.current
    const was = lastPicked.current
    before.current = null
    lastPicked.current = picked
    if (!rects || reducedMotion()) return
    for (const [key, element] of tiles.current) {
      const index = Number(key.slice(2))
      const from = key.startsWith('a')
        ? rects.get(was.includes(index) ? key : `b-${index}`)
        : picked.includes(index)
          ? undefined
          : rects.get(was.includes(index) ? `a-${index}` : key)
      if (!from) continue
      const to = cssRect(element)
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      element.style.zIndex = '2'
      element.style.pointerEvents = 'none'
      const anim = element.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 380, easing: 'cubic-bezier(0.3, 1.3, 0.5, 1)' },
      )
      void anim.finished.finally(() => {
        element.style.zIndex = ''
        element.style.pointerEvents = ''
      })
    }
  }, [picked])

  const tileRef = (key: string) => (element: HTMLButtonElement | null) => {
    if (element) tiles.current.set(key, element)
    else tiles.current.delete(key)
  }

  const update = (next: number[]) => {
    before.current = new Map([...tiles.current].map(([key, element]) => [key, cssRect(element)]))
    onChange(
      next,
      next.map((index) => bank[index] ?? ''),
    )
  }

  const shown = (token: string, position: number) => {
    if (translating) {
      const word = tileCase(token, names)
      return position === 0 ? capitalFirst(word) : word
    }
    return endMark && bank[endMark.index] === token
      ? token.slice(0, token.length - endMark.mark.length)
      : token
  }

  const label = (token: string, position: number) => {
    const text = shown(token, position)
    return translating ? (
      text
    ) : (
      <HintText
        text={text}
        hints={false}
        dictionary={tileWords}
        size={tileSizeOf(token)}
        className={styles.rubyBox}
      />
    )
  }
  const tileStyleOf = (token: string) =>
    translating
      ? undefined
      : ({ fontSize: `var(${JP_TOKEN[tileSizeOf(token)] ?? '--jp-base'})` } as CSSProperties)
  const endStyle = translating
    ? undefined
    : ({ fontSize: `var(${JP_TOKEN[tileSize] ?? '--jp-base'})` } as CSSProperties)
  const areaStyle = { '--tile-h': `${tileHeight}px` } as CSSProperties

  return (
    <>
      <Utterance
        title={
          question.kana
            ? question.items.every((id) => id.startsWith('kanji:') || id.startsWith('kanjiword:'))
              ? t.questions.kanjiBuild
              : question.tokens.some((token) => /[\u30a1-\u30fa]/.test(token))
                ? t.questions.L06Kata
                : t.questions.L06Kana
            : t.questions.L06
        }
        lead={question.context}
        text={'jp' in prompt ? prompt.jp : undefined}
        plain={'jp' in prompt ? undefined : prompt.id}
        audio={'jp' in prompt ? (prompt.audioText ?? prompt.jp) : undefined}
        newIds={newIds}
        openIds={openIds}
      />
      {intro}
      <div
        ref={areaRef}
        className={cx(styles.answerArea, review && styles.answerAreaReview)}
        style={areaStyle}
        aria-label={t.questions.answerArea}
        role="group"
      >
        {picked.map((index, order) => (
          <button
            key={index}
            ref={tileRef(`a-${index}`)}
            type="button"
            lang={translating ? undefined : 'ja'}
            className={cx(
              styles.token,
              translating && styles.tokenWord,
              correct && styles.tokenRight,
              correct && styles.win,
            )}
            style={{
              ...tileStyleOf(bank[index] ?? ''),
              ...(correct ? ({ '--i': order } as CSSProperties) : null),
            }}
            disabled={checked}
            onClick={() => update(picked.filter((value) => value !== index))}
          >
            {label(bank[index] ?? '', order)}
          </button>
        ))}
        {endMark && picked.length > 0 && (
          <span className={styles.endMark} lang="ja" style={endStyle}>
            {endMark.mark}
          </span>
        )}
      </div>
      <div
        ref={bankRef}
        className={styles.bank}
        role="group"
        aria-label={t.questions.wordBank}
        style={areaStyle}
        hidden={review}
      >
        {bank.map((token, index) => {
          const used = picked.includes(index)
          return (
            <button
              key={index}
              ref={tileRef(`b-${index}`)}
              type="button"
              lang={translating ? undefined : 'ja'}
              className={cx(
                styles.token,
                translating && styles.tokenWord,
                used && styles.tokenEmpty,
              )}
              style={tileStyleOf(token)}
              disabled={checked || used}
              aria-hidden={used || undefined}
              tabIndex={used ? -1 : undefined}
              onClick={() => {
                if (!translating && !question.kana && audio && !muteChoiceAudio)
                  audioService.play(tileSpeech(token, tileWords))
                update([...picked, index])
              }}
            >
              {label(token, -1)}
            </button>
          )
        })}
      </div>
    </>
  )
}
