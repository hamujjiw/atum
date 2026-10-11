/** Kombo tepat 5 dan 10 dirayakan dengan pop singkat di antara soal, sekali per sesi untuk tiap angka. */
export type ComboPage = 5 | 10

export const comboPageFor = (combo: number): ComboPage | null =>
  combo === 5 || combo === 10 ? combo : null
