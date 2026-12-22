import { useState, type ReactNode } from 'react'
import { Button, Icon, IconButton, Modal } from '@/components/ui'
import { announcementTexts } from '@/strings/announcement'
import { MedallionCat } from './MedallionCat'
import { ManekiPrice, PassPrices, PlanPerks } from './PlanCards'
import styles from './PlanIntroModal.module.css'

const PAGES = 5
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
  const [page, setPage] = useState(0)
  const [note, setNote] = useState('')
  const p = announcementTexts[locale].plan
  const last = page === PAGES - 1

  const go = (next: number, from: HTMLElement) => {
    setPage(next)
    // Pembaca layar membaca judul halaman yang baru.
    from.closest('dialog')?.querySelector('h2')?.focus()
  }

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

  const pages: { title: string; content: ReactNode }[] = [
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
  const current = pages[page]!

  return (
    <Modal
      open={open}
      inline={inline}
      // Tanpa onClose: tidak ada tombol X, Esc, atau ketukan di luar; keluarnya hanya di halaman terakhir.
      className={styles.modal}
      title={<span lang={locale}>{current.title}</span>}
      illustration={
        <MedallionCat
          size={page === 0 || last ? 'large' : 'medium'}
          mascot={page >= 3 ? 'mochi' : undefined}
        />
      }
      actions={
        <>
          <span className={styles.dots} role="img" aria-label={p.step(page + 1, PAGES)}>
            {pages.map((_, index) => (
              <span key={index} data-on={index === page || undefined} />
            ))}
          </span>
          {last ? (
            <>
              <Button block onClick={() => finish(onInterested)}>
                {p.interested}
              </Button>
              <Button block variant="ghost" onClick={() => finish(onClose)}>
                {p.later}
              </Button>
            </>
          ) : (
            <Button block onClick={(event) => go(page + 1, event.currentTarget)}>
              {p.next}
            </Button>
          )}
        </>
      }
    >
      <div className={styles.page} lang={locale}>
        {page > 0 && (
          <IconButton
            icon="chevronLeft"
            label={p.back}
            className={styles.back}
            onClick={(event) => go(page - 1, event.currentTarget)}
          />
        )}
        {current.content}
      </div>
    </Modal>
  )
}
