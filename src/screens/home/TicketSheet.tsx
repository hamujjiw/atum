import { BottomSheet, Button } from '@/components/ui'
import type { CityView } from '@/domain/courseView'
import { t } from '@/strings'
import styles from './Home.module.css'

interface TicketSheetProps {
  /** Kota tujuan, null kalau lembar tertutup. */
  to: CityView | null
  from: CityView | null
  onClose: () => void
  onStart: (to: CityView) => void
}

/** Konfirmasi tes tiket: isi tes, batas lulus, dan jeda kalau belum lulus. */
export function TicketSheet({ to, from, onClose, onStart }: TicketSheetProps) {
  return (
    <BottomSheet
      open={to !== null}
      onClose={onClose}
      title={to ? t.ticket.title(to.meta.name) : ''}
      footer={
        to ? (
          <>
            <Button block onClick={() => onStart(to)}>
              {t.ticket.start}
            </Button>
            <Button block variant="ghost" onClick={onClose}>
              {t.ticket.later}
            </Button>
          </>
        ) : undefined
      }
    >
      {to && from && (
        <div className={styles.sheetBody}>
          <p>{t.ticket.body(from.meta.name)}</p>
          <p className={styles.small}>{t.ticket.rule}</p>
        </div>
      )}
    </BottomSheet>
  )
}
