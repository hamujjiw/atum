/** Makna-makna satu arti: dipisah koma, titik koma, atau garis miring; keterangan dalam kurung diabaikan. */
export function meaningSenses(meaning: string): string[] {
  return meaning
    .toLowerCase()
    .replace(/[（(].*?[）)]/g, '')
    .split(/[,;/、]/)
    .map((sense) => sense.trim())
    .filter(Boolean)
}

/**
 * Dua arti berbagi satu makna (観 "melihat; pandangan" dan 見 "melihat", 速い "cepat" dan 早い "cepat; awal").
 * Pengecoh seperti itu ikut benar, jadi tidak boleh dipakai.
 */
export function sharesSense(left: string, right: string): boolean {
  const senses = new Set(meaningSenses(left))
  return meaningSenses(right).some((sense) => senses.has(sense))
}
