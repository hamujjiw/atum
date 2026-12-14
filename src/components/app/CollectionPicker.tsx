import { Segmented } from '@/components/app/Segmented'
import { Icon } from '@/components/ui'
import type { useCollectionCity } from '@/hooks/useCollectionCity'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './CollectionPicker.module.css'

export function CollectionPicker({
  level,
  levels,
  selectLevel,
  value,
  options,
  selectCity,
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
      <div className={styles.signs} role="radiogroup" aria-label={t.city.pickerTitle}>
        {options.map((option) => {
          const active = option.value === value
          const locked = Boolean(option.locked || option.disabled || option.previewDescription)
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              aria-disabled={option.locked || undefined}
              aria-haspopup={option.locked ? 'dialog' : undefined}
              aria-description={option.previewDescription}
              disabled={option.disabled}
              className={cx(styles.sign, active && styles.active, locked && styles.locked)}
              onClick={() => selectCity(option.value)}
            >
              <span className={styles.body}>
                <span className={styles.kanji} lang="ja" aria-hidden="true">
                  {option.kanji}
                </span>
                <span className={styles.name}>
                  {locked && <Icon name="lock" size={12} />}
                  {option.label}
                </span>
              </span>
              <span className={styles.rail} aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
