import { useState } from 'react'
import type { SegmentedOption } from '@/components/app/Segmented'
import { citiesOf } from '@/domain/city'
import { course } from '@/services/local/contentService'
import { useOpenCities } from './useOpenCities'

const cities = citiesOf(course)

export function useCollectionCity(extra?: SegmentedOption<string>) {
  const { open, current } = useOpenCities()
  const [selected, select] = useState<string>()
  const options: SegmentedOption<string>[] = cities
    .filter((city) => open.has(city.id))
    .map((city) => ({ value: city.id, label: city.name }))
  if (extra && !open.has(extra.value)) options.push(extra)
  const value = selected && options.some((option) => option.value === selected) ? selected : current
  return { open, options, value, select, city: cities.find((city) => city.id === value) }
}
