export interface CollectionCityOption {
  value: string
  level: string
  open: boolean
  selectable: boolean
}

/**
 * Pilih kota bawaan untuk satu level JLPT pada halaman koleksi (Kata / Ringkasan Pola):
 * 1. Utamakan kota aktif peta bila berada di level itu dan sudah punya materi yang dipelajari.
 * 2. Jika kosong, pilih kota terakhir di level yang sama (sesuai urutan kota aplikasi) yang punya
 *    materi dipelajari.
 * 3. Jika seluruh level kosong (atau pemanggil tidak mengirim `learnedCities`), pertahankan kota
 *    aktif bila berada di level itu, selain itu kota terbuka pertama di level itu.
 * Tidak pernah berpindah level secara otomatis.
 */
export function defaultCollectionCityForLevel(
  options: readonly CollectionCityOption[],
  level: string,
  currentCity: string,
  learnedCities?: ReadonlySet<string>,
  stampedCities?: ReadonlySet<string>,
): string | undefined {
  const inLevel = options.filter((option) => option.level === level && option.selectable)
  if (inLevel.length === 0) return undefined
  const currentInLevel = inLevel.some((option) => option.value === currentCity)
  if (learnedCities) {
    if (currentInLevel && learnedCities.has(currentCity)) return currentCity
    const lastLearned = [...inLevel].reverse().find((option) => learnedCities.has(option.value))
    if (lastLearned) return lastLearned.value
  }
  if (currentInLevel) return currentCity
  return (
    inLevel.find((option) => option.open)?.value ??
    inLevel.find((option) => stampedCities?.has(option.value))?.value ??
    inLevel[0]?.value
  )
}

/**
 * Tentukan kota aktif koleksi: pertahankan pilihan manual pengguna selama valid di daftar pilihan,
 * selain itu pilih kota bawaan di level kota aktif peta tanpa memindahkan level.
 */
export function resolveCollectionCity({
  options,
  currentCity,
  selectedCity,
  learnedCities,
  stampedCities,
}: {
  options: readonly CollectionCityOption[]
  currentCity: string
  selectedCity?: string
  learnedCities?: ReadonlySet<string>
  stampedCities?: ReadonlySet<string>
}): string {
  if (
    selectedCity &&
    options.some((option) => option.value === selectedCity && option.selectable)
  ) {
    return selectedCity
  }
  const currentOption = options.find((option) => option.value === currentCity)
  if (currentOption) {
    return (
      defaultCollectionCityForLevel(
        options,
        currentOption.level,
        currentCity,
        learnedCities,
        stampedCities,
      ) ?? currentCity
    )
  }
  return (
    [...options].reverse().find((option) => option.selectable)?.value ??
    options[0]?.value ??
    currentCity
  )
}
