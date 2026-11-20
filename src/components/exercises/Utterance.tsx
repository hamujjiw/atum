import { type CSSProperties, type ReactNode } from 'react'
import { useSentenceTier } from '@/hooks/useLayoutScale'
import { cx } from '@/lib/cx'
import { HintText } from './HintText'
import { ListenButton } from './ListenButton'
import { SpeakerCat } from './Speech'
import styles from './Exercises.module.css'

interface UtteranceProps {
  title: ReactNode
  /** Kalimat Jepang yang diucapkan kucing. Kosong untuk ucapan berbahasa Indonesia (`plain`). */
  text?: string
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
  furigana?: boolean
  /** Satu kanji besar (soal arti kanji): ukuran dan kucing tetap. */
  kanji?: boolean
}

const asVar = (cat: number) => ({ '--speaker-cat': `${cat}px` }) as CSSProperties

/**
 * Judul soal, kucing pembicara, dan kalimat yang diucapkannya (Pedoman tata letak soal, bagian 4a). Kucing dan
 * ukuran huruf dipilih bersama dari satu tabel tingkat: kalimat satu baris kalau mungkin, kucing mengecil dulu.
 */
export function Utterance({
  title,
  text,
  plain,
  audio,
  context,
  lead,
  before,
  after,
  newIds,
  openIds,
  hints,
  furigana,
  kanji = false,
}: UtteranceProps) {
  const tier = useSentenceTier(text ?? '', audio !== undefined)
  const sentence = text ? (
    <HintText
      text={text}
      newIds={newIds}
      openIds={openIds}
      hints={hints}
      furigana={furigana}
      size={kanji ? 40 : tier.size}
      balance={tier.level === 5}
      lines={kanji ? 1 : tier.lines}
    />
  ) : null
  const listen = audio !== undefined ? <ListenButton text={audio} /> : null
  const note =
    context || lead ? (
      <>
        {lead && <span className={cx(styles.bubbleContext, styles.leadContext)}>{lead}</span>}
        {context && <span className={styles.bubbleContext}>{context}</span>}
      </>
    ) : null
  const heading = <h1 className={styles.title}>{title}</h1>

  if (!text || kanji || tier.bubble) {
    const cat = kanji ? 96 : text ? tier.cat : 64
    return (
      <>
        {heading}
        {before}
        <div className={styles.speech} style={asVar(cat)}>
          <SpeakerCat />
          <div className={styles.bubble}>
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
        <div className={cx(styles.lineText, tier.level === 5 && styles.lineWrap)}>
          {!inHeader && listen}
          {sentence}
        </div>
      </div>
      {after}
    </>
  )
}
