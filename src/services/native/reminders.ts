import { LocalNotifications } from '@capacitor/local-notifications'
import { REMINDER_IDS, type PlannedReminder } from '@/domain/reminder'
import { eventCopy } from '@/components/app/eventCopy'
import type { SeasonalEvent } from '@/domain/seasonalEvent'
import { reminderText as r } from '@/strings/reminder'
import { nativePlatform } from '../platform'

const CHANNEL = 'pengingat'

const eventName = (event: SeasonalEvent) => {
  const copy = eventCopy(event)
  return { name: copy.titlePrefix.trim(), end: copy.untilShort }
}

function textOf(item: PlannedReminder): { title: string; body: string } {
  switch (item.kind) {
    case 'daily':
      return r.daily[item.turn % r.daily.length]!
    case 'comeback':
      return r.comeback
    case 'letter':
      return r.letter
    case 'streak':
      return r.streak(item.days)
    case 'eventStart':
      return r.eventStart(eventName(item.event).name)
    case 'eventEnd': {
      const { name, end } = eventName(item.event)
      return r.eventEnd(name, item.left, end)
    }
  }
}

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
      name: r.title,
      importance: 3,
    })
  }
  await LocalNotifications.schedule({
    notifications: plan.map((item) => ({
      id: item.id,
      ...textOf(item),
      channelId: CHANNEL,
      extra: { path: item.kind === 'eventStart' || item.kind === 'eventEnd' ? '/event' : null },
      // Bawaan plugin meminta alarm tepat waktu dan membuka pengaturan HP; pengingat tidak butuh itu.
      isExactNotification: false,
      schedule: { at: item.at, allowWhileIdle: true },
    })),
  })
}

/** Pengingat yang sudah terlanjur tampil hilang begitu aplikasinya dibuka. */
export async function clearShownReminders(): Promise<void> {
  const { notifications } = await LocalNotifications.getDeliveredNotifications()
  const shown = notifications.filter(({ id }) => REMINDER_IDS.includes(id))
  if (shown.length > 0)
    await LocalNotifications.removeDeliveredNotifications({ notifications: shown })
}

/** Notifikasi event membuka halaman event; yang lain cukup membuka aplikasinya. */
export function onReminderTap(open: (path: string) => void): void {
  void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const path: unknown = (notification.extra as { path?: unknown } | undefined)?.path
    if (path === '/event') open(path)
  })
}
