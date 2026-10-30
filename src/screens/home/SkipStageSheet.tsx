import { BottomSheet, Button } from '@/components/ui'
import { stageNumber, tahapOf } from '@/domain/city'
import type { StageView } from '@/domain/courseView'
import { t } from '@/strings'
import styles from './Home.module.css'

interface SkipStageSheetProps {
  /** Tahap tujuan, null kalau lembar tertutup. */
  stage: StageView | null
  /** Tahap yang materinya diujikan, berurutan. */
  skipped: StageView[]
  onClose: () => void
  onStart: (stage: StageView) => void
}

/** Konfirmasi lompat tahap: menjelaskan isi tes dan apa yang terjadi kalau lulus. */
export function SkipStageSheet({ stage, skipped, onClose, onStart }: SkipStageSheetProps) {
  const first = skipped[0]
  const last = skipped.at(-1)
  return (
    <BottomSheet
      open={stage !== null}
      onClose={onClose}
      title={stage ? t.skipStage.title(stageNumber(stage.meta)) : ''}
      footer={
        stage ? (
          <>
            <Button block onClick={() => onStart(stage)}>
              {t.skipStage.start}
            </Button>
            <Button block variant="ghost" onClick={onClose}>
              {t.skipStage.later}
            </Button>
          </>
        ) : undefined
      }
    >
      {stage && first && last && (
        <div className={styles.sheetBody} data-tahap={tahapOf(stage.meta.id)}>
          <p>{t.skipStage.body(stageNumber(first.meta), stageNumber(last.meta))}</p>
          <p className={styles.small}>{t.skipStage.rule}</p>
        </div>
      )}
    </BottomSheet>
  )
}
