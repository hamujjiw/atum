import { localDate } from '@/domain/dates'
import { letterToOffer } from '@/domain/letters'
import { planReminders } from '@/domain/reminder'
import { eventSwitch } from './eventSwitch'
import { contentService, course } from './local/contentService'
import { prefService } from './local/prefService'
import { store } from './local/store'
import { isNativeApp } from './platform'

/**
 * Pengingat belajar harian di aplikasi toko: dijadwalkan di HP, tanpa server dan tanpa ikut akun. Di web semua
 * cabangnya terhapus saat bundel.
 */

const plugin = () => import('./native/reminders')

const TAP_ROUTES = new Set([
  '/',
  '/belajar',
  '/kana',
  '/ulangan',
  '/kata',
  '/peringkat',
  '/profil',
  '/pengaturan',
  '/lemari',
])

let denied = false
/** Kosong berarti jadwal di HP belum diketahui, jadi selalu ditulis ulang. */
let lastPlan: string | null = null
let queue: Promise<void> = Promise.resolve()
let started = false
const listeners = new Set<() => void>()

function setDenied(value: boolean) {
  if (denied === value) return
  denied = value
  for (const listener of listeners) listener()
}

async function letterWaiting(): Promise<boolean> {
  const letters = await contentService.getLetters().catch(() => [])
  return letterToOffer(course, store.getState().progress, letters) !== null
}

async function apply(): Promise<void> {
  const { auth, user } = store.getState()
  const active = prefService.get('reminderOn') && auth.status !== 'signedOut' && user !== null
  const { reminderPermission, replaceReminders } = await plugin()
  const allowed = active && (await reminderPermission(false))
  setDenied(active && !allowed)
  const now = Date.now()
  const plan = allowed
    ? planReminders({
        now,
        today: localDate(now),
        time: prefService.get('reminderTime'),
        stats: user.stats,
        closet: user.closet,
        eventPaused: eventSwitch.pausedFor(auth),
        letterWaiting: await letterWaiting(),
      })
    : []
  const signature = JSON.stringify(plan)
  if (signature === lastPlan) return
  await replaceReminders(plan)
  lastPlan = signature
}

/** Pindah halaman lewat router tanpa memuat ulang aplikasi; di tengah pelajaran dibiarkan. */
function openPath(path: string) {
  if (!TAP_ROUTES.has(window.location.pathname)) return
  window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Berurutan, supaya batal dan jadwal dari dua perubahan yang berdekatan tidak saling menimpa. */
function refresh(): Promise<void> {
  queue = queue.then(apply).catch(() => {
    // Plugin gagal: jadwal dicoba lagi saat aplikasi dibuka berikutnya.
    lastPlan = null
  })
  return queue
}

export const reminderService = {
  get available(): boolean {
    return import.meta.env.MODE === 'mobile' && isNativeApp()
  },
  /** Izin notifikasi atum dimatikan di pengaturan HP padahal pengingatnya dinyalakan di sini. */
  isDenied: () => denied,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  /** Menyalakan pengingat dan meminta izin kalau belum ada; false berarti izinnya ditolak. */
  async enable(): Promise<boolean> {
    if (import.meta.env.MODE !== 'mobile') return false
    prefService.set('reminderOn', true)
    const allowed = await plugin()
      .then((module) => module.reminderPermission(true))
      .catch(() => false)
    await refresh()
    return allowed
  },
  async disable(): Promise<void> {
    if (import.meta.env.MODE !== 'mobile') return
    prefService.set('reminderOn', false)
    await refresh()
  },
  async setTime(time: string): Promise<void> {
    if (import.meta.env.MODE !== 'mobile') return
    prefService.set('reminderTime', time)
    await refresh()
  },
  /** Dipanggil sekali saat aplikasi terbuka: jadwal disusun ulang tiap dibuka dan tiap hari belajar tercatat. */
  start(): void {
    if (import.meta.env.MODE !== 'mobile' || started || !isNativeApp()) return
    started = true
    const onVisible = () => {
      if (document.visibilityState === 'visible')
        void plugin()
          .then((module) => module.clearShownReminders())
          .catch(() => {})
      // Dibuka: izin bisa berubah di pengaturan HP. Ditutup: cap event dan surat terbaru ikut dihitung.
      void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    const studyDay = () => {
      const { auth, user } = store.getState()
      return `${auth.status}:${user?.stats.lastGoalDate ?? ''}`
    }
    let seen = studyDay()
    store.subscribe(() => {
      const next = studyDay()
      if (next === seen) return
      seen = next
      void refresh()
    })
    onVisible()
    void plugin()
      .then((module) => module.onReminderTap(openPath))
      .catch(() => {})
  },
}
