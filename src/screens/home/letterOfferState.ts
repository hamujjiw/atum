/** Surat yang ditunda dengan Nanti saja; ditawarkan lagi setelah sesi berikutnya selesai atau saat aplikasi dibuka ulang. */
export const postponedLetters = new Set<string>()

export function offerLetterAgain() {
  postponedLetters.clear()
}
