import { useState } from 'react'
import { Button } from '@/components/ui'
import { cleanRankName, type RankBoard, type RankLevel } from '@/domain/rank'
import { RANK_NAME_MAX, RANK_NAME_MIN } from '@/domain/rankLimits'
import { rankService } from '@/services/rankService'
import { t } from '@/strings'
import styles from './Rank.module.css'

/** Isian nama tampilan, dipakai saat pertama ikut dan saat ganti nama. */
export function RankName({
  name = '',
  level,
  action,
  onSaved,
}: {
  name?: string
  level: RankLevel
  action: string
  onSaved: (board: RankBoard) => void
}) {
  const [draft, setDraft] = useState(name)
  const [status, setStatus] = useState<'idle' | 'saving' | 'name' | 'failed'>('idle')
  const clean = cleanRankName(draft)

  const save = async () => {
    setStatus('saving')
    const result = await rankService.join(clean, level)
    if (result.status !== 'ok') return setStatus(result.status)
    setStatus('idle')
    onSaved(result.board)
  }

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        if (clean.length >= RANK_NAME_MIN && status !== 'saving') void save()
      }}
    >
      <label className={styles.field}>
        <span>{t.rank.nameLabel}</span>
        <input
          value={draft}
          maxLength={RANK_NAME_MAX}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={status === 'name' || undefined}
          aria-describedby="rank-name-note"
          onChange={(event) => {
            setDraft(event.target.value)
            setStatus('idle')
          }}
        />
      </label>
      <p
        id="rank-name-note"
        className={styles.note}
        role="status"
        data-error={status === 'name' || status === 'failed' || undefined}
      >
        {status === 'name'
          ? t.rank.nameBad
          : status === 'failed'
            ? t.rank.saveFailed
            : t.rank.nameNote}
      </p>
      <Button
        type="submit"
        block
        loading={status === 'saving'}
        disabled={clean.length < RANK_NAME_MIN}
      >
        {action}
      </Button>
    </form>
  )
}
