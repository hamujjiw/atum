import { useEffect, useRef, useState } from 'react'
import { BottomSheet, Button, ChoiceButton } from '@/components/ui'
import { REPORT_KINDS, REPORT_NOTE_MAX, type ReportKind } from '@/domain/questionReport'
import { reportService } from '@/services'
import type { QuestionReport, ReportResult } from '@/services/types'
import { t } from '@/strings'
import styles from './ReportSheet.module.css'

interface ReportSheetProps {
  open: boolean
  onClose: () => void
  /** Isi laporan selain jenis dan catatan; diisi pemutar dari soal yang sedang tampil. */
  report: Pick<QuestionReport, 'questionId' | 'questionText' | 'context'>
}

/** Lembar lapor soal: pilih jenis masalah, catatan opsional, kirim. Tidak memengaruhi jawaban atau kombo. */
export function ReportSheet({ open, onClose, report }: ReportSheetProps) {
  const [kind, setKind] = useState<ReportKind | null>(null)
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | ReportResult>('idle')
  const [snapshot, setSnapshot] = useState(report)
  const [prevOpen, setPrevOpen] = useState(open)
  const resetTimer = useRef<number | undefined>(undefined)

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setSnapshot(report)
      setKind(null)
      setNote('')
      setState('idle')
    }
  }

  useEffect(() => {
    if (open) {
      window.clearTimeout(resetTimer.current)
      resetTimer.current = undefined
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  function close() {
    onClose()
    window.clearTimeout(resetTimer.current)
    // Lembar menutup dengan animasi; keadaan dikosongkan sesudahnya supaya laporan berikutnya mulai bersih.
    resetTimer.current = window.setTimeout(() => {
      setKind(null)
      setNote('')
      setState('idle')
    }, 300)
  }

  async function send() {
    if (!kind || state === 'sending') return
    setState('sending')
    try {
      setState(await reportService.send({ ...snapshot, kind, note: note.trim() }))
    } catch {
      setState('failed')
    }
  }

  const done = state === 'ok'
  return (
    <BottomSheet open={open} onClose={close} title={t.report.title}>
      {done ? (
        <div className={styles.body}>
          <p role="status" className={styles.message}>
            {t.report.thanks}
          </p>
          <Button block onClick={close}>
            {t.common.close}
          </Button>
        </div>
      ) : (
        <div className={styles.body}>
          {snapshot.questionText && <p className={styles.preview}>{snapshot.questionText}</p>}
          <div role="group" aria-label={t.report.kindLabel} className={styles.kinds}>
            {REPORT_KINDS.map((item) => (
              <ChoiceButton
                key={item}
                state={kind === item ? 'selected' : 'idle'}
                className={styles.kind}
                onClick={() => setKind(item)}
              >
                {t.report.kinds[item]}
              </ChoiceButton>
            ))}
          </div>
          <label className={styles.field}>
            <span>{t.report.noteLabel}</span>
            <textarea
              value={note}
              maxLength={REPORT_NOTE_MAX}
              rows={2}
              placeholder={t.report.notePlaceholder}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          {(state === 'needsAccount' || state === 'failed') && (
            <p role="alert" className={styles.error}>
              {state === 'needsAccount' ? t.report.needsAccount : t.report.failed}
            </p>
          )}
          <Button block disabled={!kind} loading={state === 'sending'} onClick={send}>
            {t.report.send}
          </Button>
        </div>
      )}
    </BottomSheet>
  )
}
