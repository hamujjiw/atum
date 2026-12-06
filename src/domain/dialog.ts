/**
 * Soal dialog (dua baris atau lebih): tiap baris tampil di barisnya sendiri, di kalimat soal maupun di pilihan
 * terjemahan, bukan digabung jadi satu paragraf atau dengan " / " (Pedoman tata letak soal, kerapihan soal).
 */
export const DIALOG_BREAK = '\n'

export const dialogLines = (text: string) => text.split(DIALOG_BREAK)

export const isDialog = (text: string) => text.includes(DIALOG_BREAK)

/** Baris dialog Jepang diakhiri tanda akhir; baris yang sudah berakhir ？ atau ！ tidak diberi 。 lagi. */
export const dialogText = (lines: readonly string[]) =>
  lines.length === 1
    ? (lines[0] ?? '')
    : lines.map((line) => (/[。？！?!]$/u.test(line) ? line : `${line}。`)).join(DIALOG_BREAK)
