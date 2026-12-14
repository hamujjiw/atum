import { useState } from 'react'
import type { SegmentedOption } from '@/components/app/Segmented'
import {
  citiesOf,
  HIDDEN_CITIES,
  isUpcomingLevel,
  UPCOMING_LEVELS,
  type UpcomingLevel,
} from '@/domain/city'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { useOpenCities } from './useOpenCities'

const cities = citiesOf(course)
const cityOf = (id: string) => cities.find((city) => city.id === id)
const levelOf = (id: string) => cityOf(id)?.jlptLevel ?? ''
const levelLabels = [...new Set(cities.map(({ id }) => levelOf(id)).filter(Boolean))].sort(
  (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
)

export interface CitySignOption extends SegmentedOption<string> {
  kanji: string
}

export function useCollectionCity({
  previewKobe = false,
  stampedCities,
  onCityChange,
}: {
  previewKobe?: boolean
  stampedCities?: ReadonlySet<string>
  onCityChange?: () => void
} = {}) {
  const { open, current } = useOpenCities()
  const [selected, setSelected] = useState<string>()
  const [upcoming, setUpcoming] = useState<UpcomingLevel | null>(null)
  const options: CitySignOption[] = cities
    .filter((city) => open.has(city.id) || city.id === 'kobe' || stampedCities?.has(city.id))
    .map((city) => ({
      value: city.id,
      label: city.name,
      kanji: city.kanji,
      // Kota yang belum rilis berlabel "Belum rilis", juga untuk admin yang sudah bisa membukanya.
      ...((!open.has(city.id) || HIDDEN_CITIES.includes(city.id)) && {
        disabled:
          !open.has(city.id) &&
          !(stampedCities?.has(city.id) || (city.id === 'kobe' && previewKobe)),
        previewDescription: `${city.jlptLevel}: ${HIDDEN_CITIES.includes(city.id) ? t.city.unreleased : t.city.locked}`,
      }),
    }))
  const openLevels = new Set([...open, ...(stampedCities ?? [])].map(levelOf))
  const canSelect = (option: SegmentedOption<string>) =>
    !option.disabled && openLevels.has(levelOf(option.value))
  const value =
    selected && options.some((option) => option.value === selected && canSelect(option))
      ? selected
      : current
  const level = levelOf(value)
  const activeLevel = upcoming ?? level
  const levels: SegmentedOption<string>[] = [
    ...levelLabels.map((label) => ({
      value: label,
      label,
      disabled: !openLevels.has(label),
    })),
    ...UPCOMING_LEVELS.map((label) => ({
      value: label,
      label,
      previewDescription: t.city.soon,
    })),
  ]
  const selectCity = (next: string) => {
    if (
      !upcoming &&
      (next === value || !options.some((option) => option.value === next && canSelect(option)))
    )
      return
    if (!options.some((option) => option.value === next && canSelect(option))) return
    setUpcoming(null)
    setSelected(next)
    onCityChange?.()
  }
  const selectLevel = (next: string) => {
    if (isUpcomingLevel(next)) {
      if (upcoming === next) return
      setUpcoming(next)
      onCityChange?.()
      return
    }
    if (!openLevels.has(next)) return
    if (next === level) {
      if (upcoming !== null) {
        setUpcoming(null)
        onCityChange?.()
      }
      return
    }
    const to =
      levelOf(current) === next
        ? current
        : (options.find((option) => open.has(option.value) && levelOf(option.value) === next)
            ?.value ??
          options.find(
            (option) => stampedCities?.has(option.value) && levelOf(option.value) === next,
          )?.value)
    if (to) selectCity(to)
  }
  return {
    open,
    value,
    city: cityOf(value),
    upcomingLevel: upcoming,
    picker: {
      level: activeLevel,
      levels,
      selectLevel,
      value,
      options: upcoming ? [] : options.filter((option) => levelOf(option.value) === level),
      selectCity,
      upcomingLevel: upcoming,
    },
  }
}
