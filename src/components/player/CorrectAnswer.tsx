import { Jp } from '@/components/ui'
import type { AnswerHint } from '@/domain/answerHint'
import { mixedParts } from '@/domain/exerciseAudio'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { FeedbackAnswer } from './FeedbackAnswer'
import styles from './Player.module.css'

/** Satu baris kecil di lembar umpan balik: arti kata atau alasan jawaban salah. */
export function FeedbackLine({ text, reason = false }: { text: string; reason?: boolean }) {
  return (
    <span
      className={styles.fbMeaning}
      data-feedback-meaning={reason ? undefined : ''}
      data-feedback-reason={reason ? '' : undefined}
    >
      {mixedParts(text).map((part, index) =>
        part.jp ? <Jp key={index}>{part.text}</Jp> : part.text,
      )}
    </span>
  )
}

/** Alasan singkat dari pola yang dilatih; kosong kalau yang salah bukan polanya. */
export function ReasonLine({ reason }: { reason: AnswerHint['reason'] }) {
  return reason ? <FeedbackLine text={reason[localeService.locale]} reason /> : null
}

/** Jawaban benar soal susun dan soal ketik: bagian yang berbeda ditandai, lalu alasannya. */
export function CorrectAnswer({ text, hint }: { text: string; hint?: AnswerHint }) {
  return (
    <>
      <span>{t.feedback.correctAnswer}</span>
      <div className={styles.fbAnswer}>
        <FeedbackAnswer text={text} marked={hint?.marked} />
      </div>
      <ReasonLine reason={hint?.reason} />
    </>
  )
}
