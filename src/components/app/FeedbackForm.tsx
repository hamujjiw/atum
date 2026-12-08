import { useState } from 'react'
import { Button } from '@/components/ui'
import { FEEDBACK_MAX, feedbackMailto } from '@/domain/feedback'
import { reportService } from '@/services'
import { t } from '@/strings'
import styles from './FeedbackForm.module.css'

interface FeedbackFormProps {
  className?: string
  /** Dipanggil setelah saran terkirim. */
  onSent?: () => void
  /** Tombol tambahan di bawah Kirim, misalnya "Nanti aja" di ajakan. */
  secondary?: React.ReactNode
}

/** Kotak saran dan kritik: dipakai di Pengaturan dan di ajakan sekali. */
export function FeedbackForm({ className, onSent, secondary }: FeedbackFormProps) {
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const sending = status === 'sending'
  return (
    <form
      className={className}
      onSubmit={async (event) => {
        event.preventDefault()
        if (!note.trim() || sending) return
        setStatus('sending')
        const result = await reportService.feedback(note)
        if (result === 'ok') {
          setNote('')
          setStatus('sent')
          onSent?.()
        } else setStatus('failed')
      }}
    >
      <label className={styles.field}>
        <span className="sr-only">{t.settings.feedback}</span>
        <textarea
          value={note}
          rows={3}
          maxLength={FEEDBACK_MAX}
          placeholder={t.settings.feedbackPlaceholder}
          onChange={(event) => {
            setNote(event.target.value)
            if (status === 'sent') setStatus('idle')
          }}
        />
      </label>
      <Button type="submit" block disabled={!note.trim() || sending}>
        {sending ? t.settings.feedbackSending : t.settings.feedbackSend}
      </Button>
      {secondary}
      {status === 'sent' && (
        <p className={styles.note} role="status">
          {t.settings.feedbackSent}
        </p>
      )}
      {status === 'failed' && (
        <p className={styles.note} role="alert">
          {t.settings.feedbackFailed}{' '}
          <a href={feedbackMailto(note, t.settings.feedbackSubject, __APP_VERSION__)}>
            {t.settings.feedbackEmail}
          </a>
        </p>
      )}
    </form>
  )
}
