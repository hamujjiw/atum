import { useEffect, useState } from 'react'
import type { ListenStep } from '@/domain/examMode'
import { audioService } from '@/services'

/** Jeda sebelum rekaman pertama, antarbaris percakapan, dan antarpilihan yang diucapkan. */
const LEAD_MS = 700
const LINE_GAP_MS = 450
const CHOICE_GAP_MS = 800

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/**
 * Satu klip sampai selesai. Kalau suara tidak pernah mulai (dimatikan, atau perangkat tanpa suara), langkah ini
 * selesai sendiri setelah perkiraan lamanya, supaya soal tetap bisa dijawab.
 */
function playOnce(step: ListenStep): Promise<void> {
  return new Promise((resolve) => {
    let started = false
    const finish = () => {
      window.clearTimeout(limit)
      off()
      resolve()
    }
    const limit = window.setTimeout(finish, 1500 + [...step.text].length * 300)
    const off = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) started = true
      else if (started) finish()
    })
    audioService.play(step.text, step.speaker ? { speaker: step.speaker } : undefined)
  })
}

export interface ListenState {
  /** Langkah yang sedang diputar, atau null sebelum mulai dan sesudah selesai. */
  step: number | null
  done: boolean
}

/**
 * Memutar rekaman soal mendengar sekali, berurutan, saat `key` (id soal) berganti. Tidak ada tombol ulang: soal yang
 * sudah lewat tidak bisa dibuka lagi, jadi tiap rekaman terdengar sekali (Rancangan Ujian bagian 2a).
 */
export function useListenOnce(key: string | null, steps: ListenStep[]): ListenState {
  const [state, setState] = useState<ListenState & { key: string | null }>({
    key: null,
    step: null,
    done: false,
  })

  useEffect(() => {
    if (!key) return
    let cancelled = false
    const run = async () => {
      await wait(LEAD_MS)
      for (const [index, step] of steps.entries()) {
        if (cancelled) return
        setState({ key, step: index, done: false })
        await playOnce(step)
        if (cancelled) return
        await wait(step.choice === undefined ? LINE_GAP_MS : CHOICE_GAP_MS)
      }
      if (!cancelled) setState({ key, step: null, done: true })
    }
    void run()
    return () => {
      cancelled = true
      audioService.stop()
    }
    // Hanya saat soal berganti: langkahnya ikut soal itu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state.key === key ? state : { step: null, done: false }
}
