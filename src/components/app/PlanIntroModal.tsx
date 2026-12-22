import { useState, type ReactNode } from 'react'
import { Button, Cat, Icon, IconButton, Modal } from '@/components/ui'
import { announcementTexts } from '@/strings/announcement'
import styles from './PlanIntroModal.module.css'

const PAGES = 4
const NOTE_MAX = 500

/** Pengenalan paket berbayar: terima kasih, alasan, Pass, lalu Maneki dengan tombol tertarik. */
export function PlanIntroModal({
  locale,
  open,
  onClose,
  onInterested,
  onNote,
}: {
  locale: 'id' | 'en'
  open: boolean
  onClose: () => void
  onInterested: () => void
  onNote?: (note: string) => void
}) {
  const [page, setPage] = useState(0)
  const [note, setNote] = useState('')
  const texts = announcementTexts[locale]
  const p = texts.plan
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

  const list = (items: readonly string[]) => (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item}>
          <Icon name="check" size={18} />
          {item}
        </li>
      ))}
    </ul>
  )

  const pages: { title: string; content: ReactNode }[] = [
    { title: p.hello.title, content: <p>{p.hello.body}</p> },
    {
      title: p.why.title,
      content: (
        <>
          <p className={styles.free}>{p.why.free}</p>
          <p>{p.why.body}</p>
          {list(p.why.reasons)}
        </>
      ),
    },
    {
      title: p.pass.title,
      content: (
        <>
          <p>{p.pass.body}</p>
          <ul className={styles.levels}>
            <li data-free="">
              <Icon name="check" size={16} />
              <span aria-hidden="true">Kana, Fukuoka</span>
              <span className="sr-only">{p.pass.open}</span>
            </li>
            <li>
              <Icon name="lock" size={16} />
              <span aria-hidden="true">N4, N3, N2</span>
              <span className="sr-only">{p.pass.locked}</span>
            </li>
          </ul>
          <dl className={styles.prices}>
            {p.pass.prices.map(([period, price], index) => (
              <div key={period}>
                <dt>
                  {period}
                  {index === p.pass.prices.length - 1 && <small>{p.pass.perMonth}</small>}
                </dt>
                <dd>{price}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.note}>{p.pass.note}</p>
        </>
      ),
    },
    {
      title: p.maneki.title,
      content: (
        <>
          <div className={styles.maneki}>
            <span className={styles.slots}>{p.maneki.slots}</span>
            <span className={styles.price}>{p.maneki.price}</span>
          </div>
          {list(p.maneki.perks)}
          <p className={styles.note}>{p.maneki.note}</p>
          <textarea
            className={styles.field}
            rows={1}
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
      // Tanpa onClose: tidak ada tombol X, Esc, atau ketukan di luar; keluarnya hanya di halaman terakhir.
      className={styles.modal}
      title={<span lang={locale}>{current.title}</span>}
      illustration={
        <Cat
          mood="cheer"
          mascot={last ? 'mochi' : undefined}
          size={page === 0 ? 144 : last ? 64 : 88}
          label=""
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
                {texts.later}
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
