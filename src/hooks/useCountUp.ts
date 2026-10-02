import { useEffect, useState } from 'react'
import { reducedMotion } from '@/lib/motion'

/** Angka yang menghitung naik dari `from` ke target, langsung tampil penuh bila gerak dikurangi. */
export function useCountUp(target: number, delay = 0, duration = 700, from = 0): number {
  const [value, setValue] = useState(() => (reducedMotion() ? target : from))

  useEffect(() => {
    if (reducedMotion()) return
    let frame = 0
    let start = 0
    const step = (time: number) => {
      start ||= time
      const progress = Math.min(1, (time - start) / duration)
      setValue(Math.round(from + (target - from) * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(step)
    }, delay)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [target, delay, duration, from])

  return value
}
