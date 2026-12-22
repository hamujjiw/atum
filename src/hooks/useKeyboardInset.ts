import { useEffect, useState } from 'react'
import type { Question } from '@/domain/content'

/** Keyboard layar dianggap terbuka kalau menutup lebih dari ini (bar alamat browser saja lebih pendek). */
const MIN_KEYBOARD = 120

/**
 * Isi `data-keyboard`: judul soal ketik Paw adalah soalnya sendiri (`task`, tetap tampil di atas keyboard), sedangkan
 * judul soal lain hanya perintah umum yang boleh disembunyikan.
 */
export const typeTitleRole = (question: Question | undefined): 'task' | 'label' =>
  question?.type === 'L07' && question.instruction ? 'task' : 'label'

/**
 * Tinggi keyboard layar yang menutupi halaman (px), 0 kalau tertutup atau `active` mati. iOS tidak mengecilkan
 * halaman saat keyboard muncul (hanya `visualViewport`), jadi soal ketik memakai angka ini untuk naik ke area di
 * atas keyboard dan turun lagi saat keyboard ditutup. Android sudah mengecilkan halamannya sendiri, jadi hasilnya 0.
 */
export function useKeyboardInset(active: boolean): number {
  const [inset, setInset] = useState(0)

  useEffect(() => {
    const viewport = typeof window === 'undefined' ? undefined : window.visualViewport
    if (!active || !viewport) return
    const update = () => {
      const covered = Math.max(0, window.innerHeight - viewport.height)
      // Layar yang diperbesar dengan dua jari juga mengecilkan visualViewport; itu bukan keyboard.
      const next = covered > MIN_KEYBOARD && viewport.scale < 1.01 ? Math.round(covered) : 0
      setInset(next)
      // iOS menggeser halaman supaya kolom ketik terlihat; halaman yang sudah dipendekkan tidak perlu digeser.
      if (next > 0 && window.scrollY !== 0) window.scrollTo(0, 0)
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      setInset(0)
    }
  }, [active])

  return active ? inset : 0
}
