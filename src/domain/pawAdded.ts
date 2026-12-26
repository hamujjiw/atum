/**
 * Pola yang menyusul ke Paw yang sudah tayang, dengan kata barunya. Pelajar yang sudah melewati Paw itu belum pernah
 * dikenalkan, jadi katanya tidak otomatis masuk hafalan (`backfillPawSrs`) dan polanya ditawarkan di tab Ulangan.
 */
export const ADDED_PATTERNS: Readonly<Record<string, readonly string[]>> = {
  'paw-41:tari-tari': [
    'vocab:paw-41:read-tari',
    'vocab:paw-41:see-tari',
    'vocab:paw-41:climb-tari',
    'vocab:paw-41:enter-tari',
    'vocab:paw-41:eat-tari',
    'vocab:paw-41:wear-tari',
  ],
}

export const ADDED_WORDS: ReadonlySet<string> = new Set(Object.values(ADDED_PATTERNS).flat())
