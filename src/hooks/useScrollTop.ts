import { useLayoutEffect } from 'react'

/** Layar yang muncul di rute yang sama (misalnya ringkasan) dimulai dari atas. */
export function useScrollTop() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
}
