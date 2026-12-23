/** Batas Peringkat tanpa impor lain, supaya dashboard admin tidak ikut memuat kurikulum. */

export const RANK_NAME_MIN = 2
export const RANK_NAME_MAX = 10
/** Batas XP sehari yang dihitung, sama dengan `_rank_xp`. */
export const RANK_DAY_CAP = 1000
/** Batas XP sehari dari mengulang materi yang sudah lulus, sama dengan `_rank_xp`. */
export const RANK_REPEAT_CAP = 100
/** Senin pertama batas mengulang berlaku; balapan sebelumnya memakai aturan lama sampai selesai. */
export const RANK_REPEAT_FROM = '2026-12-28'
