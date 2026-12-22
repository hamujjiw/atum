import { isPaidPath } from '@/domain/access'
import { course } from '@/services/local/contentService'
import { usePaidLock } from './useAccess'
import { useAskLock } from './useAskLock'

/** Latihan soal satu level butuh paket: ubinnya bergembok dan membuka layar terkunci. */
export function useLatsolPaid(level: string): boolean {
  const path = `/ujian/latsol/${level.toLowerCase()}`
  useAskLock(isPaidPath(course, path))
  return !usePaidLock().canOpenPath(path)
}
