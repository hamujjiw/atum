import { useSearchParams } from 'react-router'
import { citiesOf, FIRST_CITY, safeNext } from '@/domain/city'
import { course } from '@/services/local/contentService'
import { CityArrival } from './CityArrival'

/** Keep old arrival links working without a video or a timed tour. */
export function Arrival() {
  const [params] = useSearchParams()
  const cities = citiesOf(course)
  const city =
    cities.find((entry) => entry.id === params.get('kota')) ??
    cities.find((entry) => entry.id === FIRST_CITY)!
  return <CityArrival city={city} next={safeNext(params.get('lanjut'))} />
}
