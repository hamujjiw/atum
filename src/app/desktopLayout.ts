/** Rute yang memakai tata letak lebar di desktop (menu kiri, kolom tengah, panel kanan). */
const WIDE_PREFIXES = [
  '/belajar',
  '/ulangan',
  '/kana',
  '/profil',
  '/pelajaran/',
  '/ujian-tahap/',
  '/pelajari-kana/',
  '/latihan-kana/',
]

export const isWideRoute = (pathname: string) =>
  WIDE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
