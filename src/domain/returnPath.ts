/**
 * Tujuan setelah masuk atau daftar dari `?dari=`. Hanya jalur di aplikasi ini; akun yang belum selesai kenalan dan
 * onboarding selalu lewat halaman awal (`RootRedirect`), karena beberapa tujuan seperti Buku Paw tidak dijaga
 * `RequireUser` dan bisa melewati pengenalan.
 */
export function afterSignInPath(from: string | null, onboarded: boolean): string {
  if (!onboarded || !from || !from.startsWith('/') || from.startsWith('//')) return '/'
  return from === '/belajar' ? '/' : from
}
