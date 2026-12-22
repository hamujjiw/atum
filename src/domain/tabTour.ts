export type TourMode = 'home' | 'kana' | 'letters' | 'review' | 'words' | 'rank' | 'profile'

/** Daftar tur yang sudah dilihat di perangkat ini, dipisah koma. */
export const hasTour = (seen: string, mode: TourMode) => seen.split(',').includes(mode)

export const addTour = (seen: string, mode: TourMode) =>
  hasTour(seen, mode) ? seen : seen ? `${seen},${mode}` : mode
