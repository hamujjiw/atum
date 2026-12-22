import type { AnnouncementKind } from '@/domain/announcement'
import { localeService } from '@/services/local/localeService'

/** Terpisah dari id.ts dan en.ts karena hanya dipakai popup pengumuman yang dimuat malas dan dasbor admin. */
const id = {
  kinds: {
    info: 'Info',
    event: 'Event',
    promo: 'Promo',
    penting: 'Penting',
    polling: 'Polling',
    'terima-kasih': 'Terima kasih',
  } satisfies Record<AnnouncementKind, string>,
  ok: 'Oke',
  later: 'Nanti aja',
  read: 'Aku udah baca',
  thanks: 'Makasih udah jawab!',
}

export type AnnouncementStrings = typeof id

const en: AnnouncementStrings = {
  kinds: {
    info: 'News',
    event: 'Event',
    promo: 'Offer',
    penting: 'Important',
    polling: 'Quick poll',
    'terima-kasih': 'Thank you',
  },
  ok: 'Okay',
  later: 'Maybe later',
  read: 'Got it',
  thanks: 'Thanks for answering!',
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
