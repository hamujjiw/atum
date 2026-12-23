import { useState } from 'react'
import { Icon } from '@/components/ui'
import type { ChoiceQuestionL10, Item } from '@/domain/content'
import { itemSound } from '@/domain/itemSound'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { HintText } from './HintText'
import { ListenButton } from './ListenButton'
import styles from './Exercises.module.css'

interface WordCardProps {
  item: Item
  face: ChoiceQuestionL10['face']
  fresh: boolean
  /** Soal sudah diperiksa: kartu berbalik memperlihatkan jawabannya. */
  revealed: boolean
}

/**
 * Kartu kata di tab Kata. Muka depan berisi kata, atau emoji dengan artinya; muka belakang kata dan arti.
 * Kata baru boleh dibalik dulu sebelum menjawab; kartu tebakan baru berbalik setelah diperiksa.
 */
export function WordCard({ item, face, fresh, revealed }: WordCardProps) {
  const [peek, setPeek] = useState(false)
  const flipped = revealed || peek
  const word = <HintText text={item.jp} hints={false} className={styles.wordJp} />

  return (
    <div className={styles.wordWrap}>
      <div className={cx(styles.wordCard, flipped && styles.wordFlipped)}>
        <div
          className={cx(styles.wordFront, (fresh || face !== 'emoji') && styles.wordFrontPadded)}
          aria-hidden={flipped}
        >
          {fresh && (
            <span className={styles.wordNew}>
              <Icon name="star" size={14} strokeWidth={2.6} />
              {t.questions.newWord}
            </span>
          )}
          {face !== 'word' && item.emoji && (
            <span className={styles.wordEmoji} aria-hidden="true">
              {item.emoji}
            </span>
          )}
          {face === 'emoji' && item.meaning && (
            <span className={styles.wordMeaning}>{item.meaning}</span>
          )}
          {face !== 'emoji' && word}
          {face !== 'emoji' && (
            <span className={styles.wordSay}>
              <ListenButton text={itemSound(item).text} options={itemSound(item)} />
            </span>
          )}
        </div>
        <div className={cx(styles.wordFront, styles.wordBack)} aria-hidden={!flipped}>
          {item.emoji && (
            <span className={styles.wordEmojiSmall} aria-hidden="true">
              {item.emoji}
            </span>
          )}
          {word}
          <span className={styles.wordMeaning}>{item.meaning}</span>
        </div>
      </div>
      {fresh && !revealed && (
        <button
          type="button"
          className={styles.wordFlip}
          aria-pressed={peek}
          onClick={() => setPeek((value) => !value)}
        >
          <Icon name="review" size={18} />
          {peek ? t.words.flipBack : t.words.flip}
        </button>
      )}
    </div>
  )
}
