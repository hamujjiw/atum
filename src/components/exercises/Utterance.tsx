import { type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { useAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { dialogLines } from '@/domain/dialog'
import { useSentenceFit, useSentenceTier, useViewport } from '@/hooks/useLayoutScale'

import { HintText } from './HintText'
import { ListenButton } from './ListenButton'
import { SpeakerCat } from './Speech'
import styles from './Exercises.module.css'

const DIALOG_SIZES = [20, 18, 16] as const

interface UtteranceProps {
  title: ReactNode
  /** Kalimat Jepang yang diucapkan kucing. Kosong untuk ucapan berbahasa Indonesia (`plain`). */
  text?: string
  kana?: string | null
  /** Teks Indonesia di gelembung (soal susun kalimat dan isian). */
  plain?: string
  /** Teks yang diputar tombol suara; kosong: tanpa tombol. */
  audio?: string
  /** Keterangan kecil di atas kalimat. */
  context?: string
  /** Konteks soal (`question.context`): baris kecil di atas ucapan, mis. kalimat yang sedang dijawab. */
  lead?: string
  /** Narasi di antara judul dan kalimat. */
  before?: ReactNode
  /** Elemen sesudah kalimat (pertanyaan situasi). */
  after?: ReactNode
  newIds?: string[]
  openIds?: string[]
  hints?: boolean
  /** Satu kanji besar (soal arti kanji): ukuran dan kucing tetap. */
  kanji?: boolean
  /** Furigana di atas kanji; dimatikan di soal cara baca kanji. */
  furigana?: boolean
  /** Ringkas di HP pendek (soal isian L09 yang tata letaknya dikunci). */
  compact?: boolean
}

const asVar = (cat: number) => ({ '--speaker-cat': `${cat}px` }) as CSSProperties

/**
 * Judul soal, kucing pembicara, dan kalimat yang diucapkannya (Pedoman tata letak soal, bagian 4a). Kucing dan
 * ukuran huruf dipilih bersama dari satu tabel tingkat: kalimat satu baris kalau mungkin, kucing mengecil dulu.
 */
export function Utterance({
  title,
  text,
  kana,
  plain,
  audio,
  context,
  lead,
  before,
  after,
  newIds,
  openIds,
  hints,
  kanji = false,
  furigana = true,
  compact = false,
}: UtteranceProps) {
  const { audio: aidAudio } = useAid()
  // Soal dialog: ukuran dari baris terpanjang, lalu tiap baris di barisnya sendiri.
  const rows = text ? dialogLines(text) : []
  const longest = rows.reduce((a, b) => ([...b].length > [...a].length ? b : a), '')
  const sentenceTier = useSentenceTier(longest, audio !== undefined)
  const { column } = useViewport()
  const dialogFit = useSentenceFit(longest, column, DIALOG_SIZES)
  // Dialog: kalimat selebar kolom (tombol suara di baris judul), ukuran yang membuat tiap kalimat satu baris.
  const tier =
    rows.length > 1
      ? {
          ...sentenceTier,
          level: 4 as const,
          cat: 40 as const,
          bubble: false,
          buttonAt: 'header' as const,
          size: dialogFit.size,
          lines: dialogFit.lines,
        }
      : sentenceTier
  const canTapAudio = Boolean(audio && aidAudio)
  const playPrompt = (event: MouseEvent<HTMLElement>) => {
    if (!audio || !aidAudio) return
    // Jangan bentrok dengan tombol speaker (`ListenButton`) atau tombol arti kata (`HintText`).
    if ((event.target as HTMLElement).closest('button')) return
    audioService.play(audio)
  }
  const row = (line: string) => (
    <HintText
      text={line}
      kana={kana}
      newIds={newIds}
      openIds={openIds}
      hints={hints}
      {...(!furigana && { reading: { romaji: false, furigana: false } })}
      size={kanji ? 40 : tier.size}
      balance={tier.level === 5}
      lines={kanji ? 1 : tier.lines}
    />
  )
  const sentence = !text ? null : rows.length > 1 ? (
    <span className={styles.dialogRows}>
      {rows.map((line, index) => (
        <span key={index} className={styles.dialogRow}>
          {row(line)}
        </span>
      ))}
    </span>
  ) : (
    row(text)
  )
  const listen = audio !== undefined ? <ListenButton text={audio} /> : null
  const note =
    context || lead ? (
      <>
        {lead && <span className={cx(styles.bubbleContext, styles.leadContext)}>{lead}</span>}
        {context && <span className={styles.bubbleContext}>{context}</span>}
      </>
    ) : null
  const heading = <h1 className={cx(styles.title, compact && styles.compactTitle)}>{title}</h1>

  if (!text || kanji || tier.bubble) {
    const cat = kanji ? 96 : text ? tier.cat : 64
    return (
      <>
        {heading}
        {before}
        <div className={cx(styles.speech, compact && styles.compactSpeech)} style={asVar(cat)}>
          <SpeakerCat />
          <div
            className={cx(
              styles.bubble,
              compact && styles.compactBubble,
              canTapAudio && styles.playable,
            )}
            onClick={canTapAudio ? playPrompt : undefined}
          >
            {listen}
            <span className={styles.bubbleStack}>
              {note}
              {sentence ?? <span className={styles.bubbleText}>{plain}</span>}
            </span>
          </div>
        </div>
        {after}
      </>
    )
  }

  const inHeader = tier.buttonAt === 'header'
  return (
    <>
      <div className={styles.head} style={asVar(40)}>
        <SpeakerCat />
        {heading}
        <span className={styles.headEnd}>{inHeader && listen}</span>
      </div>
      {before}
      <div className={styles.line}>
        {note}
        <div
          className={cx(
            styles.lineText,
            tier.level === 5 && styles.lineWrap,
            canTapAudio && styles.playable,
          )}
          onClick={canTapAudio ? playPrompt : undefined}
        >
          {!inHeader && listen}
          {sentence}
        </div>
      </div>
      {after}
    </>
  )
}
