import { useState } from 'react'
import type { SegmentedOption } from '@/components/app/Segmented'
import { citiesOf } from '@/domain/city'
import { course } from '@/services/local/contentService'
import { useOpenCities } from './useOpenCities'

const cities = citiesOf(course)
const cityOf = (id: string) => cities.find((city) => city.id === id)
const levelOf = (id: string) => cityOf(id)?.jlptLevel ?? ''

export function useCollectionCity(extra?: SegmentedOption<string>, onCityChange?: () => void) {
  const { open, current } = useOpenCities()
  const [selected, setSelected] = useState<string>()
  const options: SegmentedOption<string>[] = cities
    .filter((city) => open.has(city.id))
    .map((city) => ({ value: city.id, label: city.name }))
  if (extra && !open.has(extra.value)) options.push(extra)
  const value = selected && options.some((option) => option.value === selected) ? selected : current
  const level = levelOf(value)
  const levels = [...new Set(options.map(({ value }) => levelOf(value)).filter(Boolean))]
    .sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)))
    .map((label) => ({ value: label, label }))
  const selectCity = (next: string) => {
    if (next === value) return
    setSelected(next)
    onCityChange?.()
  }
  const selectLevel = (next: string) => {
    if (next === level) return
    const to =
      levelOf(current) === next
        ? current
        : options.find((option) => levelOf(option.value) === next)?.value
    if (to) selectCity(to)
  }
  return {
    open,
    value,
    city: cityOf(value),
    picker: {
      level,
      levels,
      selectLevel,
      value,
      options: options.filter((option) => levelOf(option.value) === level),
      selectCity,
    },
  }
}
