import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomSheet, Button, ProgressBar } from '@/components/ui'
import type { KanaScript } from '@/domain/content'
import {
  KANA_STAGE_PATH,
  PAW_KANA_GROUPS,
  basicsKnown,
  kanaProgress,
  marksLessonDone,
} from '@/domain/kanaGate'
import { useAppState } from '@/hooks/useAppState'
import { KanaLockContext } from '@/hooks/useKanaLock'
import { kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import { TabHost } from './TabHost'
import styles from './KanaLock.module.css'

export function KanaLockProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { progress, srs } = useAppState()
  const evidence = kanaProgress(progress.kana)
  // Huruf dasar dulu, lalu bagian bertitik (diajarkan lewat pelajaran aturannya, bukan per huruf).
  const remaining = PAW_KANA_GROUPS.filter((group) => !evidence.passed[group.id]).sort(
    (a, b) => Number(a.family === 'marks') - Number(b.family === 'marks'),
  )
  const next = remaining[0]
  const learned = PAW_KANA_GROUPS.length - remaining.length
  const progressText = t.kanaGate.finishProgress(learned, PAW_KANA_GROUPS.length)
  const basicsLeft = (script: KanaScript) =>
    kanaTable[script].gojuon.some((row) => row.some((cell) => cell && !srs.items[cell.id]))
  const unlearned = (['hira', 'kata'] as const).find(
    (script) => !basicsKnown(kanaTable, srs.items, script, evidence),
  )
  const nextPath = !next
    ? KANA_STAGE_PATH
    : next.family === 'basic' && basicsLeft(next.script)
      ? `/pelajari-kana/${next.script}`
      : next.family === 'marks' && !marksLessonDone(evidence)
        ? unlearned
          ? `/pelajari-kana/${unlearned}`
          : `${KANA_STAGE_PATH}/bertitik`
        : `${KANA_STAGE_PATH}/belajar/${next.id}`
  const [open, setOpen] = useState(location.state?.kanaLocked === true)
  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <KanaLockContext value={() => setOpen(true)}>
      {children}
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={t.kanaGate.finish}
        footer={
          <>
            <Button block onClick={() => go(nextPath)}>
              {t.kanaGate.nextLesson}
            </Button>
            <Button
              block
              variant="secondary"
              onClick={() => {
                setOpen(false)
                navigate(`${KANA_STAGE_PATH}/tes`, { state: { skipShortcut: true } })
              }}
            >
              {t.kanaGate.skipTest}
            </Button>
          </>
        }
      >
        <div className={styles.content}>
          <TabHost tab="huruf" lines={[t.kanaGate.lockedDetail]} />
          <div className={styles.progress}>
            <ProgressBar
              value={learned / PAW_KANA_GROUPS.length}
              tone="primary"
              label={t.kanaGate.finish}
              valueText={progressText}
            />
            <p className={styles.count}>{progressText}</p>
          </div>
        </div>
      </BottomSheet>
    </KanaLockContext>
  )
}
