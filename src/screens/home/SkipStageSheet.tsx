import { BottomSheet, Button, SheetMessage } from '@/components/ui'
import { stageNumber } from '@/domain/city'
import type { StageView } from '@/domain/courseView'
import { t } from '@/strings'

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
        <SheetMessage
          lead={t.skipStage.body(stageNumber(first.meta), stageNumber(last.meta))}
          note={t.skipStage.rule}
        />
      )}
    </BottomSheet>
  )
}
