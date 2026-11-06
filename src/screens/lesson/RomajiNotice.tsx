import { Button, Cat } from '@/components/ui'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './Lesson.module.css'
import { Sparkburst } from './Summary'

interface RomajiNoticeProps {
  onReady: () => void
  onKeepRomaji: () => void
}

/** Sekali saja, sebelum pelajaran pertama di unit tanpa romaji (setelah kana tamat). */
export function RomajiNotice({ onReady, onKeepRomaji }: RomajiNoticeProps) {
  const { cat } = useStats()
  useScrollTop()
  useCueOnMount('celebrate')
  return (
    <div className={styles.summary}>
      <div className={cx(styles.growHero, 'mizutama')}>
        <div className={cx(styles.growCat, styles.popIn)}>
          <span className={cx(styles.burst, styles.burstLight)} aria-hidden="true" />
          <Sparkburst />
          <Cat stage={cat.stage} mood="cheer" size={200} label="" />
        </div>
      </div>
      <div className={styles.summaryBody}>
        <div className={cx(styles.center, styles.rise)} style={delay(300)}>
          <h1 className={styles.title}>{t.romajiNotice.title}</h1>
          <p className={styles.muted}>{t.romajiNotice.body}</p>
        </div>
      </div>
      <div className={cx(styles.footer, styles.rise)} style={delay(500)}>
        <Button block onClick={onReady} autoFocus>
          {t.romajiNotice.ready}
        </Button>
        <Button block variant="secondary" onClick={onKeepRomaji}>
          {t.romajiNotice.keep}
        </Button>
      </div>
    </div>
  )
}
