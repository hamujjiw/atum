import { usePaidLock } from './useAccess'
import { useAskLock } from './useAskLock'

/** Latihan soal level mana yang butuh paket: pilihan level dan ubinnya bergembok, lalu membuka layar terkunci. */
export function useLatsolPaid(): (level: string) => boolean {
  useAskLock(true)
  const { canOpenPath } = usePaidLock()
  return (level) => !canOpenPath(`/ujian/latsol/${level.toLowerCase()}`)
}
