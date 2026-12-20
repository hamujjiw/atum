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
  '/profil',
  '/pengaturan',
  '/lemari',
  '/event',
  '/kota',
  '/masuk',
])

/**
 * Gerbang polling "langkah berikutnya" (dimuat malas dari AppShell). Dipasang hanya setelah satu sesi
 * belajar selesai, untuk akun masuk yang sudah selesai kana sebelum sesi itu. AppShell menahan beranda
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
  const kanaDone = user?.badges['penakluk-kana'] !== undefined
  const lessons = user?.stats.lessonsCompleted ?? 0
  const before = useRef({ lessons, kanaDone, pathname })

  useEffect(() => {
    if (!account) return
    void pollService.retry(account).then((result) => {
      if (result === 'ok') pollService.claimReward()
    })
  }, [account])

  useEffect(() => {
    const prev = before.current
    before.current = { lessons, kanaDone, pathname }
    if (lessons <= prev.lessons || !account || !prev.kanaDone) return
    // Hanya sesi yang baru selesai di layar belajar, bukan angka yang naik karena sinkron saat aplikasi dibuka.
    if (TAB_ROUTES.has(prev.pathname)) return
    void pollService.pending(account).then((open) => {
      if (open) onArmed(true)
    })
  }, [lessons, kanaDone, pathname, account, onArmed])

  if (!held || !account) return null
  return <PollScreen account={account} onDone={() => onArmed(false)} />
}
