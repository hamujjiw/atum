import { HIDDEN_CITIES } from './city'
import { PAW_CITY_EXAM, PAW_HIROSHIMA_EXAM, PAW_OKAYAMA_EXAM, pawsOfCity } from './pawMap'

/** A passed live city is the smallest skippable placement block. */
export const placementCities = [
  { id: 'fukuoka', name: 'Fukuoka', exam: PAW_CITY_EXAM, level: 'earlyN5' as const },
  { id: 'hiroshima', name: 'Hiroshima', exam: PAW_HIROSHIMA_EXAM, level: 'N5' as const },
  { id: 'okayama', name: 'Okayama', exam: PAW_OKAYAMA_EXAM, level: 'earlyN4' as const },
].filter((city) => !HIDDEN_CITIES.includes(city.id))

export function cityPlacementOutcome(cityIndex: number, passed: boolean) {
  const city = placementCities[cityIndex]
  if (!city) throw new Error('Unknown placement city')
  const next = passed ? placementCities[cityIndex + 1] : undefined
  const completed = placementCities.slice(0, cityIndex + (passed ? 1 : 0))
  const skippedUnitIds = completed.flatMap((entry) => pawsOfCity(entry.id).map((paw) => paw.id))
  const startPaws = pawsOfCity(next?.id ?? city.id)
  const finished = passed && !next
  const startUnit = finished ? startPaws.at(-1)!.id : startPaws[0]!.id
  return {
    startUnit,
    skippedUnitIds,
    arrivePath: finished ? '/belajar' : `/pelajaran/${startUnit}`,
  }
}
