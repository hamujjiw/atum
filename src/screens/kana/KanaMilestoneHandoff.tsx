import { useState, type ReactNode } from 'react'
import { Button, Icon, Paw } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { MilestoneHandoff } from '../lesson/Milestone'
import layout from '../lesson/Lesson.module.css'
import styles from './KanaMilestoneHandoff.module.css'

export function KanaMilestoneHandoff({ children }: { children: ReactNode }) {
  const [introduced, setIntroduced] = useState(false)
  if (introduced)
    return (
      <MilestoneHandoff title={t.milestone.introduction} introduction>
        {children}
      </MilestoneHandoff>
    )
  return (
    <main className={layout.summary} data-milestone-step="unlock">
      <div className={cx(layout.summaryBody, styles.body)}>
        <div className={styles.unlock} aria-hidden="true">
          <Paw size={220} className={styles.paw} />
          <span className={styles.lock}>
            <Icon name="lock" size={32} />
          </span>
          <span className={styles.check}>
            <Icon name="check" size={32} />
          </span>
        </div>
        <h1 className={layout.display}>{t.milestone.pawUnlocked}</h1>
      </div>
      <div className={layout.footer}>
        <Button block autoFocus onClick={() => setIntroduced(true)}>
          {t.common.continue}
        </Button>
      </div>
    </main>
  )
}
