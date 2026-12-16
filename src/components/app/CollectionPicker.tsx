import { CitySignPicker } from '@/components/app/CitySignPicker'
import { FeedSoon } from '@/components/app/FeedSoon'
import { Segmented } from '@/components/app/Segmented'
import { Cat } from '@/components/ui'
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
        <section className={styles.soonCard} aria-label={t.city.levelSoon(upcomingLevel)}>
          <Cat mascot="atum" mood="sleep" size={108} label="" />
          <p className={styles.soonText}>{t.city.levelSoon(upcomingLevel)}</p>
          <FeedSoon />
        </section>
      ) : (
        <CitySignPicker
          label={t.city.pickerTitle}
          value={value}
          options={options}
          onChange={selectCity}
        />
      )}
    </div>
  )
}
