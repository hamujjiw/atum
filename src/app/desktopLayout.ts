/** Halaman pengembangan tetap berupa kolom HP di desktop; layar lain mengatur tata letak lebarnya sendiri. */
const NARROW_PREFIXES = ['/_komponen', '/gerak-kucing', '/demo/animasi']

export const isWideRoute = (pathname: string) =>
  !NARROW_PREFIXES.some((prefix) => pathname.startsWith(prefix))
