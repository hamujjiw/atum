import { useState, type ReactNode } from 'react'
import { Button, IconButton, Modal } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import { announcementTexts } from '@/strings/announcement'
import { MedallionCat } from './MedallionCat'
import styles from './SlideModal.module.css'

export interface Slide {
  title: string
  content: ReactNode
  /** Kosong berarti kucing pengguna. */
  mascot?: MascotId
  /** Halaman yang harus dijawab dulu sebelum lanjut. */
  nextDisabled?: boolean
  /** Kucing tetap kecil di halaman pertama dan terakhir, untuk halaman yang isinya banyak. */
  dense?: boolean
}

/** Popup beberapa halaman, satu pesan per halaman; hanya bisa ditutup di halaman terakhir. */
export function SlideModal({
  locale,
  open,
  slides,
  actions,
  inline,
}: {
  locale: 'id' | 'en'
  open: boolean
  slides: readonly Slide[]
  /** Tombol di halaman terakhir. */
  actions: ReactNode
  inline?: boolean
}) {
  const [page, setPage] = useState(0)
  const p = announcementTexts[locale].slides
  const last = page === slides.length - 1
  const current = slides[page]!

  const go = (next: number, from: HTMLElement) => {
    setPage(next)
    // Pembaca layar membaca judul halaman yang baru.
    from.closest('dialog')?.querySelector('h2')?.focus()
  }

  return (
    <Modal
      open={open}
      inline={inline}
      // Tanpa onClose: tidak ada tombol X, Esc, atau ketukan di luar; keluarnya hanya di halaman terakhir.
      className={styles.modal}
      title={<span lang={locale}>{current.title}</span>}
      illustration={
        <MedallionCat
          size={(page === 0 || last) && !current.dense ? 'large' : 'medium'}
          mascot={current.mascot}
        />
      }
      actions={
        <>
          <span className={styles.dots} role="img" aria-label={p.step(page + 1, slides.length)}>
            {slides.map((_, index) => (
              <span key={index} data-on={index === page || undefined} />
            ))}
          </span>
          {last ? (
            actions
          ) : (
            <Button
              block
              disabled={current.nextDisabled}
              onClick={(event) => go(page + 1, event.currentTarget)}
            >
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
