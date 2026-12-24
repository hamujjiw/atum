import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { humanCheckEnabled, mountHumanCheck, type HumanCheckHandle } from '@/services/humanCheck'
import styles from './HumanCheck.module.css'

/** Kotak pengecekan bot di atas tombol kirim. Tidak terlihat kecuali pengguna perlu mencentang. */
export function HumanCheck({ ref, locale }: { ref: Ref<HumanCheckHandle>; locale: string }) {
  const box = useRef<HTMLDivElement>(null)
  const check = useRef<ReturnType<typeof mountHumanCheck> | null>(null)
  const [open, setOpen] = useState(false)

  useImperativeHandle(ref, () => ({
    take: () => check.current?.take() ?? Promise.resolve(undefined),
  }))

  useEffect(() => {
    if (!humanCheckEnabled || !box.current) return
    const mounted = mountHumanCheck(box.current, {
      locale,
      theme: getComputedStyle(box.current).colorScheme === 'dark' ? 'dark' : 'light',
      onInteractive: () => setOpen(true),
    })
    check.current = mounted
    return () => {
      check.current = null
      mounted.remove()
    }
  }, [locale])

  return humanCheckEnabled ? (
    <div ref={box} className={styles.box} data-open={open || undefined} />
  ) : null
}
