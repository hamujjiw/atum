/** Satu suku kata: satu huruf, huruf gabungan (きゃ), atau partikel. */
export const ONE_MORA = /^[぀-ヿ][ゃゅょャュョァィゥェォ]?$/

/**
 * Kunci klip suara: spasi dan tanda titik atau seru di akhir diabaikan, tanda tanya tetap
 * karena intonasinya berbeda. Dipakai generator klip dan pemutar supaya teksnya cocok.
 */
export function voiceKey(text: string, slow = false): string {
  const key = text.replace(/\s+/g, '').replace(/[。．.！!]+$/, '')
  return slow ? `slow:${key}` : key
}

export function isOneMora(text: string): boolean {
  return ONE_MORA.test(text.replace(/[。、？！?!\s]/g, ''))
}
