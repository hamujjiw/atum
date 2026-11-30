import { useState } from 'react'
import { citiesOf } from '@/domain/city'
import { course } from '@/services/local/contentService'
import { useOpenCities } from './useOpenCities'

const cities = citiesOf(course)

export function useCollectionCity(extra?: { value: string; label: string }) {
  const { open, current } = useOpenCities()
  const [selected, select] = useState<string>()
  const options = cities
    .filter((city) => open.has(city.id))
    .map((city) => ({ value: city.id, label: city.name }))
  if (extra) options.push(extra)
  const value = selected && options.some((option) => option.value === selected) ? selected : current
  return { open, options, value, select, city: cities.find((city) => city.id === value) }
}
