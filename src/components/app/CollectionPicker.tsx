import { Segmented } from '@/components/app/Segmented'
import type { useCollectionCity } from '@/hooks/useCollectionCity'
import { t } from '@/strings'

export function CollectionPicker({
  level,
  levels,
  selectLevel,
  value,
  options,
  selectCity,
}: ReturnType<typeof useCollectionCity>['picker']) {
  return (
    <div>
      {level && (
        <Segmented
          label={t.city.levelPickerTitle}
          options={levels}
          value={level}
          onChange={selectLevel}
        />
      )}
      <Segmented
        variant="chips"
        label={t.city.pickerTitle}
        options={options}
        value={value}
        onChange={selectCity}
      />
    </div>
  )
}
