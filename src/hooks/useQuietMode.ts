import { useCallback, useState, useSyncExternalStore } from 'react'
import { QUIET_MS } from '@/domain/quietMode'

// Hanya di memori: membuka atum lagi berarti soal dengar kembali seperti biasa.
let until = 0
const listeners = new Set<() => void>()

function setQuiet(on: boolean) {
  until = on ? Date.now() + QUIET_MS : 0
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Pengguna lagi tidak bisa dengar: soal dengar jadi soal baca dan suara otomatis diam. Batas waktunya baru dilihat
 * lewat `checkQuiet` saat pindah soal, jadi soal tidak pernah berubah bentuk di tengah menjawab.
 */
export function useQuietMode() {
  const end = useSyncExternalStore(subscribe, () => until)
  const [checkedAt, setCheckedAt] = useState(() => Date.now())
  const checkQuiet = useCallback(() => setCheckedAt(Date.now()), [])
  return { quiet: end > checkedAt, setQuiet, checkQuiet }
}
