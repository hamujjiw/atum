/** Nama tombol pilihan dialog: tiap kalimat di barisnya sendiri (G46), jadi di antara kalimat boleh ada spasi. */
export const dialogName = (lines: readonly string[]) =>
  new RegExp(
    `^${lines.map((line) => line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*')}$`,
    'u',
  )
