import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useAppState } from '@/hooks/useAppState'
import { pollService } from '@/services/pollService'
import { PollScreen } from './PollScreen'

/** Halaman tab dan daftar; sesi belajar selalu di rute lain. */
const TAB_ROUTES = new Set([
  '/',
  '/belajar',
  '/kana',
  '/ulangan',
  '/kata',
  '/peringkat',
  '/profil',
  '/pengaturan',
  '/lemari',
  '/event',
  '/kota',
  '/masuk',
])

/**
 * Gerbang polling "langkah berikutnya" (dimuat malas dari AppShell) untuk akun masuk yang sudah pernah
 * menyelesaikan satu sesi: dipasang saat beranda atau tab Kana dibuka, atau setelah sesi selesai. AppShell menahan beranda
 * selama `held`, jadi polling tampil sebelum kembali ke beranda dan hadiah terbang tetap diputar sesudahnya.
 */
export default function PollGate({
  held,
  onArmed,
}: {
  held: boolean
  onArmed: (armed: boolean) => void
}) {
  const { auth, user } = useAppState()
  const { pathname } = useLocation()
  const account =
    auth.status === 'linked' ? (auth.uid ?? (pollService.cloud ? null : 'lokal')) : null
  const lessons = user?.stats.lessonsCompleted ?? 0
  const before = useRef({ lessons, pathname })
  const opened = useRef(false)

  useEffect(() => {
    if (!account) return
    void pollService.retry(account)
  }, [account])

  // Akun lama yang pernah belajar: sekali per buka aplikasi, saat beranda atau tab Kana tampil (angka sesi bisa baru naik
  // setelah sinkron).
  useEffect(() => {
    if (opened.current || !account || lessons === 0) return
    if (pathname !== '/belajar' && pathname !== '/kana') return
    opened.current = true
    void pollService.pending(account).then((open) => {
      if (open) onArmed(true)
    })
  }, [lessons, pathname, account, onArmed])

  useEffect(() => {
    const prev = before.current
    before.current = { lessons, pathname }
    if (lessons <= prev.lessons || !account) return
    // Hanya sesi yang baru selesai di layar belajar, bukan angka yang naik karena sinkron saat aplikasi dibuka.
    if (TAB_ROUTES.has(prev.pathname)) return
    void pollService.pending(account).then((open) => {
      if (open) onArmed(true)
    })
  }, [lessons, pathname, account, onArmed])

  if (!held || !account) return null
  return <PollScreen account={account} onDone={() => onArmed(false)} />
}
