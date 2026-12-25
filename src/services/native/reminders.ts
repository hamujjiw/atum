import { LocalNotifications } from '@capacitor/local-notifications'
import { REMINDER_IDS, type PlannedReminder } from '@/domain/reminder'
import { t } from '@/strings'
import { nativePlatform } from '../platform'

const CHANNEL = 'pengingat'

export async function reminderPermission(ask: boolean): Promise<boolean> {
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'granted' || !ask) return display === 'granted'
  return (await LocalNotifications.requestPermissions()).display === 'granted'
}

/** Mengganti seluruh jadwal pengingat; daftar kosong berarti semuanya dibatalkan. */
export async function replaceReminders(plan: readonly PlannedReminder[]): Promise<void> {
  await LocalNotifications.cancel({ notifications: REMINDER_IDS.map((id) => ({ id })) })
  if (plan.length === 0) return
  if (nativePlatform() === 'android') {
    await LocalNotifications.createChannel({
      id: CHANNEL,
      name: t.reminder.title,
      importance: 3,
    })
  }
  await LocalNotifications.schedule({
    notifications: plan.map(({ id, at, comeback, turn }) => {
      const texts = comeback ? t.reminder.comeback : t.reminder.daily
      const text = texts[turn % texts.length]!
      return {
        id,
        title: text.title,
        body: text.body,
        channelId: CHANNEL,
        // Bawaan plugin meminta alarm tepat waktu dan membuka pengaturan HP; pengingat tidak butuh itu.
        isExactNotification: false,
        schedule: { at, allowWhileIdle: true },
      }
    }),
  })
}

/** Pengingat yang sudah terlanjur tampil hilang begitu aplikasinya dibuka. */
export async function clearShownReminders(): Promise<void> {
  const { notifications } = await LocalNotifications.getDeliveredNotifications()
  const shown = notifications.filter(({ id }) => REMINDER_IDS.includes(id))
  if (shown.length > 0)
    await LocalNotifications.removeDeliveredNotifications({ notifications: shown })
}
