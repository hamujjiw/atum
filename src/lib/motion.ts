/** Lama animasi keluar dalam milidetik, nol jika pengguna memilih gerak dikurangi. */
export function exitDurationMs(base = 200): number {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : base
}
