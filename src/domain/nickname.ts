export const NICKNAME_MAX = 20

/** Nama panggilan yang ditulis pengguna, dirapikan; kosong berarti nama lama tetap dipakai. */
export const cleanNickname = (value: string) =>
  value.replace(/\s+/g, ' ').trim().slice(0, NICKNAME_MAX)
