import { Button, Cat, Icon, Modal } from '@/components/ui'
import type { IconName } from '@/components/ui/Icon'
import {
  DATE_POLL_PATH,
  NEWS_INTRO_PATH,
  PLAN_INTRO_PATH,
  type Announcement,
  type AnnouncementKind,
} from '@/domain/announcement'
import { announcementTexts } from '@/strings/announcement'
import styles from './AnnouncementModal.module.css'
import { DatePollModal } from './DatePollModal'
import { NewsIntroModal } from './NewsIntroModal'
import { PlanIntroModal } from './PlanIntroModal'

/** Warna dari palet tahap (`data-tahap`), supaya tiap jenis langsung beda tanpa token baru. */
const LOOK: Record<AnnouncementKind, { tone: number; icon: IconName; mood: 'idle' | 'cheer' }> = {
  info: { tone: 1, icon: 'info', mood: 'idle' },
  event: { tone: 2, icon: 'event', mood: 'cheer' },
  promo: { tone: 5, icon: 'shop', mood: 'cheer' },
  penting: { tone: 0, icon: 'alert', mood: 'idle' },
  polling: { tone: 3, icon: 'chat', mood: 'idle' },
  'terima-kasih': { tone: 6, icon: 'heart', mood: 'cheer' },
}

/** Tampilan popup pengumuman; dipakai aplikasi dan pratinjau di Dashboard admin. */
export function AnnouncementModal({
  announcement,
  locale,
  open,
  onClose,
  onCta,
  onAnswer,
  votes = null,
  onNote,
  inline,
}: {
  announcement: Announcement
  locale: 'id' | 'en'
  open: boolean
  onClose: () => void
  onCta: () => void
  /** `plan` hanya diisi polling tanggal mulai paket. */
  onAnswer: (index: number, plan?: number) => void
  /** Jumlah jawaban sejauh ini, untuk polling yang menampilkan hasilnya. */
  votes?: readonly number[] | null
  /** Masukan bebas dari pengenalan paket; tanpa ini (pratinjau admin) tidak dikirim ke mana pun. */
  onNote?: (note: string) => void
  /** Kartunya saja di tempat, untuk pratinjau langsung di Dashboard admin. */
  inline?: boolean
}) {
  const { kind, title, body, cta, options } = announcement
  const p = announcementTexts[locale]
  const look = LOOK[kind]
  const important = kind === 'penting'
  if (cta?.path === PLAN_INTRO_PATH)
    return (
      <PlanIntroModal
        locale={locale}
        open={open}
        onClose={onClose}
        onInterested={onCta}
        onNote={onNote}
        inline={inline}
      />
    )
  if (cta?.path === NEWS_INTRO_PATH)
    return (
      <NewsIntroModal
        locale={locale}
        open={open}
        onClose={onClose}
        onOpen={onCta}
        inline={inline}
      />
    )
  if (cta?.path === DATE_POLL_PATH && options)
    return (
      <DatePollModal
        locale={locale}
        open={open}
        dates={options}
        votes={votes}
        onDone={onAnswer}
        onNote={onNote}
        inline={inline}
      />
    )
  return (
    <Modal
      open={open}
      inline={inline}
      // Pengumuman penting hanya ditutup lewat tombolnya, bukan Esc atau ketukan di luar.
      onClose={important ? undefined : onClose}
      showClose={false}
      role={important ? 'alertdialog' : 'dialog'}
      className={styles.modal}
      title={
        <span className={styles.head} data-tahap={look.tone}>
          <span className={styles.chip}>
            <Icon name={look.icon} size={16} />
            {p.kinds[kind]}
          </span>
          <span lang={locale}>{title[locale]}</span>
        </span>
      }
      // Polling sampai empat pilihan: tanpa kucing supaya muat di layar 660 px.
      illustration={options ? undefined : <Cat mood={look.mood} size={104} label="" />}
      actions={
        <>
          {options?.map((option, index) => (
            <Button key={index} block variant="secondary" onClick={() => onAnswer(index)}>
              {option[locale]}
            </Button>
          ))}
          {!options && cta && (
            <Button block onClick={onCta}>
              {cta.label[locale]}
            </Button>
          )}
          {!options && !cta && (
            <Button block onClick={onClose}>
              {important ? p.read : p.ok}
            </Button>
          )}
          {(options || cta) && (
            <Button block variant="ghost" onClick={onClose}>
              {important ? p.read : p.later}
            </Button>
          )}
        </>
      }
    >
      <span lang={locale}>{body[locale]}</span>
    </Modal>
  )
}
