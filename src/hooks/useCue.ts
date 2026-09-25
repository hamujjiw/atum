import { useEffect, useRef } from 'react'
import { audioService } from '@/services'
import type { CueKind } from '@/services/types'

/** Bunyi dan getar sekali saat layar muncul. */
export function useCueOnMount(kind: CueKind | null) {
  const played = useRef(false)
  useEffect(() => {
    if (!kind || played.current) return
    played.current = true
    audioService.cue(kind)
  }, [kind])
}
