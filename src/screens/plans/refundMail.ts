import { CONTACT_EMAIL } from '@/domain/feedback'
import { planTexts } from '@/strings/plans'

export const refundMail = (invoice: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(planTexts.history.refundSubject(invoice))}`
