import { createContext } from 'react'
import type { CatMood } from '@/domain/catGrowth'

/** Suasana hati kucing pembicara di soal: senang saat jawaban benar, sedih saat salah. */
export const SpeakerMood = createContext<CatMood>('idle')
