import { useSyncExternalStore } from 'react'
import { audioService } from '@/services'

/** Benar selama teks Jepang sedang dibacakan. */
export function useSpeaking(): boolean {
  return useSyncExternalStore(audioService.onSpeakingChange, audioService.isSpeaking, () => false)
}
