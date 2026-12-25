/** Paling lama jarak antara keputusan membuka popup dan dialognya benar-benar terbuka. */
export const POPUP_TURN_MS = 1000
let takenAt = -Infinity

export const overlayOpen = () =>
  document.querySelector('dialog[open], [data-overlay-open]') !== null

/**
 * Giliran popup yang muncul sendiri (surat, pengumuman, ajakan). Dialog baru terbuka sesudah React menggambar ulang,
 * jadi dua popup yang waktunya jatuh bersamaan sama-sama melihat layar kosong lalu bertumpuk. Yang pertama mengambil
 * giliran; selama itu yang lain mencoba lagi nanti.
 */
export const popupTurnTaken = () => performance.now() - takenAt < POPUP_TURN_MS
export const takePopupTurn = () => {
  takenAt = performance.now()
}
