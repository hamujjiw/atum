import { useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { announcementTexts } from '@/strings/announcement'
import { ManekiPrice, PassPrices, PlanPerks } from './PlanCards'
import { SlideModal, type Slide } from './SlideModal'
import styles from './PlanIntroModal.module.css'

const NOTE_MAX = 500

/** Pengenalan paket berbayar: terima kasih, yang tetap gratis dan alasannya, Pass, Maneki, lalu penutup dengan masukan dan tombol tertarik. */
export function PlanIntroModal({
  locale,
  open,
  onClose,
  onInterested,
  onNote,
  inline,
}: {
  locale: 'id' | 'en'
  open: boolean
  onClose: () => void
  onInterested: () => void
  onNote?: (note: string) => void
  inline?: boolean
}) {
  const [note, setNote] = useState('')
  const p = announcementTexts[locale].plan

  const finish = (then: () => void) => {
    if (note.trim()) onNote?.(note.trim())
    then()
  }

  const stillFree = (
    <p className={styles.stillFree}>
      <Icon name="heart" size={16} />
      <span>{p.stillFree}</span>
    </p>
  )

  const slides: Slide[] = [
    { title: p.hello.title, content: <p>{p.hello.body}</p> },
    {
      title: p.further.title,
      content: (
        <>
          <p className={styles.free}>
            <Icon name="heart" size={20} />
            <span>{p.further.free}</span>
          </p>
          <p>{p.further.body}</p>
          <PlanPerks items={p.further.list} icons={['chat', 'vibrate', 'bolt']} />
        </>
      ),
    },
    {
      title: p.pass.title,
      content: (
        <>
          {stillFree}
          <p>{p.pass.body}</p>
          <PassPrices prices={p.pass.prices} was={p.pass.was} />
        </>
      ),
    },
    {
      title: p.maneki.title,
      mascot: 'mochi',
      content: (
        <>
          {stillFree}
          <ManekiPrice slots={p.maneki.slots} price={p.maneki.price} />
          <PlanPerks items={p.maneki.perks} icons={['book', 'star', 'hanger']} gold />
        </>
      ),
    },
    {
      title: p.closing.title,
      mascot: 'mochi',
      content: (
        <>
          <p>{p.closing.body}</p>
          <textarea
            className={styles.field}
            rows={3}
            maxLength={NOTE_MAX}
            aria-label={p.note}
            placeholder={p.note}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </>
      ),
    },
  ]

  return (
    <SlideModal
      locale={locale}
      open={open}
      inline={inline}
      slides={slides}
      actions={
        <>
          <Button block onClick={() => finish(onInterested)}>
            {p.interested}
          </Button>
          <Button block variant="ghost" onClick={() => finish(onClose)}>
            {p.later}
          </Button>
        </>
      }
    />
  )
}
