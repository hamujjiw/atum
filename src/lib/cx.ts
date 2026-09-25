/** Menggabungkan nama kelas CSS, mengabaikan nilai kosong. */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ')
}
