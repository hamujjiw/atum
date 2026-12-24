import { useMemo, useState } from 'react'
import { bukuPawGroups } from '@/domain/bukuPaw'
import { citiesOf, isUpcomingLevel } from '@/domain/city'
import { nextIncompletePawId, type PawMapCity } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useOpenCities } from '@/hooks/useOpenCities'
import { course } from '@/services/local/contentService'

/** Pilihan level dan kota di rak Buku Paw. Dipegang BooksLayout supaya tidak hilang saat pindah ke rak JFT. */
export function useBookShelf() {
  const { user, progress } = useAppState()
  const admin = useAdmin()
  const { open: openCities } = useOpenCities()
  const courseCities = useMemo(() => citiesOf(course), [])
  const levelOf = useMemo(() => {
    const byId = new Map(courseCities.map((entry) => [entry.id, entry.jlptLevel ?? '']))
    return (id: string) => byId.get(id) ?? ''
  }, [courseCities])
  const unlockedLevels = useMemo(
    () => new Set([...openCities].map(levelOf).filter(Boolean)),
    [openCities, levelOf],
  )
  const isLevelLocked = (level: string) => !admin && (!level || !unlockedLevels.has(level))
  // Pengguna biasa hanya melihat Buku Paw yang sudah tersedia; admin tetap melihat semua beserta tanda Segera.
  const allGroups = useMemo(
    () =>
      bukuPawGroups(course, admin)
        .filter((group) => !isUpcomingLevel(levelOf(group.cityId)))
        .map((group) => ({
          ...group,
          paws: admin ? group.paws : group.paws.filter((paw) => paw.ready),
        }))
        .filter((group) => group.paws.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [admin, courseCities],
  )
  const cities = useMemo(
    () =>
      [...new Map(allGroups.map((group) => [group.cityId, group.cityName])).entries()].map(
        ([value, label]) => ({
          value: value as PawMapCity,
          label,
          kanji: courseCities.find((entry) => entry.id === value)?.kanji ?? label,
        }),
      ),
    [allGroups, courseCities],
  )
  const levels = useMemo(
    () =>
      [...new Set(cities.map(({ value }) => levelOf(value)).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cities],
  )
  // Bawaannya kota yang sedang dibuka (bila levelnya sudah terbuka) atau kota terbuka pertama yang masih punya Paw belum lulus.
  const [city, setCity] = useState<PawMapCity>(() => {
    const currentCity = user?.settings.city as PawMapCity | undefined
    if (
      currentCity &&
      cities.some((entry) => entry.value === currentCity) &&
      !isLevelLocked(levelOf(currentCity))
    ) {
      return currentCity
    }
    const unlockedCities = cities.filter((entry) => !isLevelLocked(levelOf(entry.value)))
    const pool = unlockedCities.length > 0 ? unlockedCities : cities
    return (
      pool.find(({ value }) => nextIncompletePawId(progress, value))?.value ??
      pool.at(-1)?.value ??
      'fukuoka'
    )
  })
  const activeCity = cities.some((entry) => entry.value === city)
    ? city
    : (cities[0]?.value ?? 'fukuoka')
  const activeLevel = levelOf(activeCity)
  const activeLevelLocked = isLevelLocked(activeLevel)
  const levelCities = activeLevel
    ? cities.filter((entry) => levelOf(entry.value) === activeLevel)
    : cities
  const selectLevel = (nextLevel: string) => {
    const inLevel = cities.filter((entry) => levelOf(entry.value) === nextLevel)
    const next =
      inLevel.find(({ value }) => nextIncompletePawId(progress, value))?.value ?? inLevel[0]?.value
    if (next) setCity(next)
  }
  const groups = allGroups.filter((group) => group.cityId === activeCity)
  return {
    levelOf,
    isLevelLocked,
    levels,
    activeCity,
    activeLevel,
    activeLevelLocked,
    levelCities,
    selectLevel,
    setCity,
    groups,
  }
}

export type BookShelfState = ReturnType<typeof useBookShelf>
