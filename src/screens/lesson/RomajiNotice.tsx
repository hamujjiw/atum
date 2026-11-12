import { Button, Cat } from '@/components/ui'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import lesson from './Lesson.module.css'
import styles from './RomajiNotice.module.css'
import { Sparkburst } from './Summary'

interface RomajiNoticeProps {
  onReady: () => void
  onKeepRomaji: () => void
}

/** Sekali saja, sebelum pelajaran pertama di unit tanpa romaji (setelah kana tamat). */
export function RomajiNotice({ onReady, onKeepRomaji }: RomajiNoticeProps) {
  useScrollTop()
  return (
    <main className={styles.screen}>
      <div className={cx(styles.hero, 'mizutama')}>
        <div className={cx(styles.cat, lesson.popIn)}>
          <span className={cx(lesson.burst, lesson.burstLight)} aria-hidden="true" />
          <Sparkburst />
          <Cat mood="cheer" size={180} label="" />
        </div>
      </div>
      <div className={cx(styles.text, lesson.rise)} style={delay(250)}>
        <h1 className={styles.title}>{t.romajiNotice.title}</h1>
        <p className={styles.body}>{t.romajiNotice.body}</p>
      </div>
      <div className={cx(styles.actions, lesson.rise)} style={delay(400)}>
        <Button block onClick={onReady} autoFocus>
          {t.romajiNotice.ready}
        </Button>
        <Button block variant="secondary" onClick={onKeepRomaji}>
          {t.romajiNotice.keep}
        </Button>
      </div>
    </main>
  )
}
