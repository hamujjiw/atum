import { BottomSheet, Button, SheetMessage } from '@/components/ui'
import { stageNumber } from '@/domain/city'
import type { StageView } from '@/domain/courseView'
import { t } from '@/strings'
import styles from './Home.module.css'

interface SkipStageSheetProps {
  open: boolean
  destinations: StageView[]
  stage: StageView | undefined
  /** Tahap yang materinya diujikan, berurutan. */
  skipped: StageView[]
  onSelect: (stageId: number | null) => void
  onClose: () => void
  onStart: (stage: StageView) => void
}

export function SkipStageSheet({
  open,
  destinations,
  stage,
  skipped,
  onSelect,
  onClose,
  onStart,
}: SkipStageSheetProps) {
  const first = skipped[0]
  const last = skipped.at(-1)
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.skipStage.button}
      footer={
        <>
          <Button block disabled={!stage} onClick={() => stage && onStart(stage)}>
            {t.skipStage.start}
          </Button>
          <Button block variant="ghost" onClick={onClose}>
            {t.skipStage.later}
          </Button>
        </>
      }
    >
      <div className={styles.skipContent}>
        <label>
          {t.skipStage.destination}
          <select
            value={stage?.meta.id ?? ''}
            onChange={(event) => onSelect(Number(event.target.value) || null)}
          >
            <option value="">{t.skipStage.choose}</option>
            {destinations.map(({ meta }) => (
              <option key={meta.id} value={meta.id}>
                {t.home.stageBanner(stageNumber(meta))} · {meta.title}
              </option>
            ))}
          </select>
        </label>
        {first && last && (
          <SheetMessage
            lead={t.skipStage.body(stageNumber(first.meta), stageNumber(last.meta))}
            note={t.skipStage.rule}
          />
        )}
      </div>
    </BottomSheet>
  )
}
