import { Button } from '@/components/ui'
import { MemoryTile } from '@/components/exercises/MemoryHint'
import { announcementTexts } from '@/strings/announcement'
import { PlanPerks } from './PlanCards'
import { SlideModal } from './SlideModal'
import styles from './NewsIntroModal.module.css'

/** Kabar fitur baru: cara ingat huruf, Simulasi JFT-Basic, dan Balap Kucing. */
export function NewsIntroModal({
  locale,
  open,
  onClose,
  onOpen,
  inline,
}: {
  locale: 'id' | 'en'
  open: boolean
  onClose: () => void
  onOpen: () => void
  inline?: boolean
}) {
  const p = announcementTexts[locale]
  return (
    <SlideModal
      locale={locale}
      open={open}
      inline={inline}
      slides={[
        {
          title: p.news.letters.title,
          content: (
            <>
              <p>{p.news.letters.body}</p>
              <div className={styles.letters} aria-hidden="true">
                <MemoryTile letter="く" type="kana" />
                <MemoryTile letter="つ" type="kana" />
                <MemoryTile letter="休" type="kanji" />
              </div>
            </>
          ),
        },
        {
          title: p.news.jft.title,
          mascot: 'ace',
          content: <PlanPerks items={p.news.jft.list} icons={['clock', 'headphones', 'review']} />,
        },
        {
          title: p.news.race.title,
          mascot: 'miko',
          content: <PlanPerks items={p.news.race.list} icons={['bolt', 'clock', 'trophy']} gold />,
        },
      ]}
      actions={
        <>
          <Button block onClick={onOpen}>
            {p.news.open}
          </Button>
          <Button block variant="ghost" onClick={onClose}>
            {p.later}
          </Button>
        </>
      }
    />
  )
}
