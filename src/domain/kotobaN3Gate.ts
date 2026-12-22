/**
 * Gerbang tunggal akses paket Kotoba N3.
 * Terbuka otomatis saat pengguna mencapai N3 (Osaka, Paw 97) atau kota sesudahnya.
 * Hak akses paketnya diperiksa terpisah lewat Paw pertama N3 (`KOTOBA_N3_PAW`).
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

export const KOTOBA_N3_PAW = 'paw-97'

export function canAccessKotobaN3(openCities: ReadonlySet<string>): boolean {
  for (const city of N3_OR_ABOVE_CITIES) {
    if (openCities.has(city)) return true
  }
  return false
}
