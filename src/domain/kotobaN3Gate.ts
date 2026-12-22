/**
 * Gerbang tunggal akses paket Kotoba N3.
 * Terbuka otomatis saat pengguna mencapai N3 (Osaka, Paw 97) atau kota sesudahnya.
 * Hak akses paketnya diperiksa terpisah lewat alamatnya (`canOpenPath`).
 */
const N3_OR_ABOVE_CITIES = new Set([
  'osaka',
  'kyoto',
  'nagoya',
  'shizuoka',
  'yokohama',
  'tokyo',
  'sendai',
])

export function canAccessKotobaN3(openCities: ReadonlySet<string>): boolean {
  for (const city of N3_OR_ABOVE_CITIES) {
    if (openCities.has(city)) return true
  }
  return false
}
