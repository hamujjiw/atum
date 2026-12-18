import { CitySignPicker } from '@/components/app/CitySignPicker'
import { FeedSoonCard } from '@/components/app/FeedSoon'
import { Segmented } from '@/components/app/Segmented'
import type { useCollectionCity } from '@/hooks/useCollectionCity'
import { t } from '@/strings'
import styles from './CollectionPicker.module.css'

export function CollectionPicker({
  level,
  levels,
  selectLevel,
  value,
  options,
  selectCity,
  upcomingLevel,
}: ReturnType<typeof useCollectionCity>['picker']) {
  const showCities = !upcomingLevel && options.length > 1
  if (!level && !upcomingLevel && !showCities) return null
  return (
    <div className={styles.wrap}>
      {level && (
        <Segmented
          label={t.city.levelPickerTitle}
          options={levels}
          value={level}
          onChange={selectLevel}
        />
      )}
      {upcomingLevel ? (
        <FeedSoonCard
          size="md"
          title={t.city.levelSoon(upcomingLevel)}
          aria-label={t.city.levelSoon(upcomingLevel)}
        />
      ) : (
        showCities && (
          <CitySignPicker
            label={t.city.pickerTitle}
            value={value}
            options={options}
            onChange={selectCity}
          />
        )
      )}
    </div>
  )
}
