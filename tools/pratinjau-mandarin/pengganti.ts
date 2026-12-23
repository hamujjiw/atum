/** Pengganti hook dan layanan yang membaca akun atau konten Jepang; halaman pratinjau tidak memakai keduanya. */
import { normalizeLook } from '@/domain/catLook'

const rupa = normalizeLook(undefined)
export const useMascot = () => 'atum' as const
export const useWear = () => null
export const useCatLook = () => rupa
export const useCatName = () => 'atum'
export const useLetterData = () => null
export const useKanjiLearned = () => () => true
export const unreadKanjiParts = () => []
export const displayGlossary = {}
export const loneKanjiReading = () => null
export const localeService = { locale: 'id' as const }
