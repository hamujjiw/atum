import { useState } from 'react'
import type { SegmentedOption } from '@/components/app/Segmented'
import {
  citiesOf,
  FIRST_CITY,
  HIDDEN_CITIES,
  isUpcomingLevel,
  UPCOMING_LEVELS,
  type UpcomingLevel,
} from '@/domain/city'
import {
  defaultCollectionCityForLevel,
  resolveCollectionCity,
  type CollectionCityOption,
} from '@/domain/collectionCity'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { useAppState } from './useAppState'
import { useAskLock } from './useAskLock'
import { useOpenCities } from './useOpenCities'

const cities = citiesOf(course)
const cityOf = (id: string) => cities.find((city) => city.id === id)
const levelOf = (id: string) => cityOf(id)?.jlptLevel ?? ''
const levelLabels = [
  ...new Set(
    cities
      .map(({ id }) => levelOf(id))
      .filter((label): label is string => Boolean(label) && !isUpcomingLevel(label)),
  ),
].sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)))

export interface CitySignOption extends SegmentedOption<string> {
  kanji: string
}

export function useCollectionCity({
  previewKobe = false,
  stampedCities,
  learnedCities,
  onCityChange,
}: {
  previewKobe?: boolean
  stampedCities?: ReadonlySet<string>
  learnedCities?: ReadonlySet<string>
  onCityChange?: () => void
} = {}) {
  const { auth, user, demo } = useAppState()
  const { open, current } = useOpenCities()
  // Kunci akun agar pilihan kota/level manual satu akun tidak pernah terbawa ke akun lain.
  const accountKey = `${auth.status}:${auth.uid ?? ''}:${user?.email ?? ''}:${user?.createdAt ?? ''}:${user?.displayName ?? ''}:${demo.admin ? '1' : '0'}`
  const [selectedState, setSelectedState] = useState<{ account: string; city: string } | null>(null)
  const [upcomingState, setUpcomingState] = useState<{
    account: string
    level: UpcomingLevel
  } | null>(null)
  const selected = selectedState?.account === accountKey ? selectedState.city : undefined
  const upcoming = upcomingState?.account === accountKey ? upcomingState.level : null
  const options: CitySignOption[] = cities
    .filter(
      (city) =>
        !isUpcomingLevel(city.jlptLevel ?? '') &&
        (open.has(city.id) || city.id === 'kobe' || stampedCities?.has(city.id)),
    )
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
  const resolvedOptions: CollectionCityOption[] = options.map((option) => ({
    value: option.value,
    level: levelOf(option.value),
    open: open.has(option.value),
    selectable: canSelect(option),
  }))
  const value = resolveCollectionCity({
    options: resolvedOptions,
    currentCity: current,
    selectedCity: selected,
    learnedCities,
    stampedCities,
  })
  useAskLock(value !== FIRST_CITY)
  const level = levelOf(value)
  const effectiveUpcoming: UpcomingLevel | null =
    upcoming ?? (isUpcomingLevel(level) ? level : null)
  const activeLevel = effectiveUpcoming ?? level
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
    if (!options.some((option) => option.value === next && canSelect(option))) return
    const changed = next !== value
    setUpcomingState(null)
    // Simpan pilihan manual meski sama dengan nilai bawaan saat ini agar pilihan tidak bergeser
    // bila progres/kota aktif berubah sesudahnya.
    setSelectedState({ account: accountKey, city: next })
    if (!changed) return
    onCityChange?.()
  }
  const selectLevel = (next: string) => {
    if (isUpcomingLevel(next)) {
      if (upcoming === next) return
      setUpcomingState({ account: accountKey, level: next })
      return
    }
    if (!openLevels.has(next)) return
    if (next === level) {
      if (upcoming !== null) setUpcomingState(null)
      return
    }
    const to = defaultCollectionCityForLevel(
      resolvedOptions,
      next,
      current,
      learnedCities,
      stampedCities,
    )
    if (to) selectCity(to)
  }
  return {
    open,
    value,
    city: cityOf(value),
    upcomingLevel: effectiveUpcoming,
    picker: {
      level: activeLevel,
      levels,
      selectLevel,
      value,
      options: effectiveUpcoming ? [] : options.filter((option) => levelOf(option.value) === level),
      selectCity,
      upcomingLevel: effectiveUpcoming,
    },
  }
}
