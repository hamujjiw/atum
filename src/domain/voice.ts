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

/** Kanji tunggal yang tidak punya bacaan kana, misalnya kanji di tab Huruf: bisa dibaca ひ atau にち. */
const LONE_KANJI = /^[一-鿿]$/

/**
 * Teks yang sengaja tanpa suara, dinilai dari bacaan kananya: satu suku kata (berdesah kalau dibacakan
 * sendirian) dan kanji tunggal tanpa bacaan (mesin suara menebak bacaannya dan sering salah).
 */
export function isSilent(reading: string): boolean {
  return isOneMora(reading) || LONE_KANJI.test(reading.replace(/[。、？！?!\s]/g, ''))
}
