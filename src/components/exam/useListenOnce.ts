import { useCallback, useEffect, useRef, useState } from 'react'
import type { ListenStep } from '@/domain/examMode'
import { audioService } from '@/services'

/** Jeda sebelum rekaman pertama, antarbaris percakapan, dan antarpilihan yang diucapkan. */
const LEAD_MS = 700
const LINE_GAP_MS = 450
const CHOICE_GAP_MS = 800
/** Batas tunggu sebelum pemutaran benar-benar mulai (cukup untuk jaringan lambat dan coba ulang Range). */
const START_TIMEOUT_MS = 10_000
/** Batas tunggu gesture saat autoplay tertahan agar soal ujian tidak menggantung tanpa akhir. */
const BLOCKED_TIMEOUT_MS = 12_000
const GESTURE_EVENTS = ['click', 'keydown'] as const

interface CancelHandle {
  cancel(): void
  readonly promise: Promise<void>
}

function cancellableWait(ms: number): CancelHandle {
  let timer = 0
  let done = () => {}
  const promise = new Promise<void>((resolve) => {
    done = () => {
      window.clearTimeout(timer)
      resolve()
    }
    timer = window.setTimeout(done, ms)
  })
  return { promise, cancel: done }
}

/**
 * Satu klip sampai selesai. Timer batas durasi baru dijalankan sesudah pemutaran benar-benar mulai (`started`),
 * bukan sebelum unduh/dekode selesai. Jika autoplay diblokir (mis. Safari setelah jeda hitung mundur), tunggu satu
 * gesture pengguna untuk memutar ulang sekali agar jatah dengar tunggal tidak hangus diam-diam.
 */
function playOnce(
  step: ListenStep,
  onBlockedChange: (blocked: boolean, retry: (() => void) | null) => void,
): CancelHandle {
  let settled = false
  let started = false
  let retried = false
  let startTimer = 0
  let limitTimer = 0
  let blockedTimer = 0
  let gestureOff: (() => void) | null = null
  let off: () => void = () => {}
  let resolvePromise: () => void = () => {}

  const clearTimers = () => {
    window.clearTimeout(startTimer)
    window.clearTimeout(limitTimer)
    window.clearTimeout(blockedTimer)
  }

  const clearGesture = () => {
    gestureOff?.()
    gestureOff = null
  }

  const finish = () => {
    if (settled) return
    settled = true
    clearTimers()
    clearGesture()
    off()
    onBlockedChange(false, null)
    resolvePromise()
  }

  const timeoutFinish = () => {
    if (settled) return
    audioService.stop()
    finish()
  }

  const markStarted = () => {
    if (settled || started) return
    started = true
    clearTimers()
    clearGesture()
    onBlockedChange(false, null)
    const maxDurationMs = Math.max(4000, 2500 + [...step.text].length * 450)
    limitTimer = window.setTimeout(timeoutFinish, maxDurationMs)
  }

  const startPlayback = () => {
    if (settled || started) return
    if (!step.text.trim() || !audioService.supported) {
      finish()
      return
    }
    clearTimers()
    clearGesture()
    onBlockedChange(false, null)
    startTimer = window.setTimeout(() => {
      if (settled || started) return
      if (!audioService.supported || retried) {
        timeoutFinish()
        return
      }
      retried = true
      const retry = () => startPlayback()
      const onGesture = () => retry()
      for (const type of GESTURE_EVENTS)
        window.addEventListener(type, onGesture, { capture: true, once: true, passive: true })
      gestureOff = () => {
        for (const type of GESTURE_EVENTS)
          window.removeEventListener(type, onGesture, { capture: true })
      }
      blockedTimer = window.setTimeout(timeoutFinish, BLOCKED_TIMEOUT_MS)
      onBlockedChange(true, retry)
    }, START_TIMEOUT_MS)
    audioService.play(step.text, step.speaker ? { speaker: step.speaker } : undefined)
    if (audioService.isSpeaking()) markStarted()
  }

  const promise = new Promise<void>((resolve) => {
    resolvePromise = resolve
    off = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) markStarted()
      else if (started) finish()
    })
    startPlayback()
  })

  return { promise, cancel: finish }
}

export interface ListenState {
  /** Langkah yang sedang diputar, atau null sebelum mulai dan sesudah selesai. */
  step: number | null
  done: boolean
  /** True bila pemutaran tertahan (mis. autoplay diblokir) dan menunggu ketukan/gesture untuk mencoba sekali lagi. */
  blocked?: boolean
  /** Picu ulang sekali saat `blocked` aktif. */
  retry?: () => void
}

/**
 * Memutar rekaman soal mendengar sekali, berurutan, saat `key` (id soal) berganti. Tidak ada tombol ulang: soal yang
 * sudah lewat tidak bisa dibuka lagi, jadi tiap rekaman terdengar sekali (Rancangan Ujian bagian 2a).
 */
export function useListenOnce(key: string | null, steps: ListenStep[]): ListenState {
  const [state, setState] = useState<{
    key: string | null
    step: number | null
    done: boolean
    blocked: boolean
  }>({
    key: null,
    step: null,
    done: false,
    blocked: false,
  })
  const retryRef = useRef<(() => void) | null>(null)
  const retry = useCallback(() => {
    retryRef.current?.()
  }, [])

  useEffect(() => {
    if (!key) return
    let cancelled = false
    let active: CancelHandle | null = null
    const run = async () => {
      active = cancellableWait(LEAD_MS)
      await active.promise
      for (const [index, step] of steps.entries()) {
        if (cancelled) return
        setState({ key, step: index, done: false, blocked: false })
        active = playOnce(step, (blocked, nextRetry) => {
          retryRef.current = nextRetry
          if (!cancelled) setState({ key, step: index, done: false, blocked })
        })
        await active.promise
        if (cancelled) return
        active = cancellableWait(step.choice === undefined ? LINE_GAP_MS : CHOICE_GAP_MS)
        await active.promise
      }
      if (!cancelled) setState({ key, step: null, done: true, blocked: false })
    }
    void run()
    return () => {
      cancelled = true
      retryRef.current = null
      active?.cancel()
      audioService.stop()
    }
    // Hanya saat soal berganti: langkahnya ikut soal itu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  if (state.key !== key) return { step: null, done: false, blocked: false, retry }
  return { step: state.step, done: state.done, blocked: state.blocked, retry }
}
