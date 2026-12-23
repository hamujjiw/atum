import type { PatternBoard } from './PatternBoard'

// Kegunaan semua pola cukup besar, jadi papan ini tidak ikut muatan pertama aplikasi; TabLayout memuatnya saat luang.
let board: typeof PatternBoard | null = null

/** Papan Pola yang sudah dimuat, atau null; dibaca saat render supaya papan yang siap tampil tanpa jeda kosong. */
export const loadedPatternBoard = () => board

export const loadPatternBoard = () =>
  import('./PatternBoard').then((module) => {
    board = module.PatternBoard
    return { default: module.PatternBoard }
  })
