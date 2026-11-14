import { BottomSheet, Button, SheetMessage } from '@/components/ui'
import type { CityView } from '@/domain/courseView'
import { t } from '@/strings'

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
      {to && from && <SheetMessage lead={t.ticket.body(from.meta.name)} note={t.ticket.rule} />}
    </BottomSheet>
  )
}
