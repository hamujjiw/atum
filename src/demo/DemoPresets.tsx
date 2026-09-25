import { useNavigate } from 'react-router'
import { Icon } from '@/components/ui'
import { t } from '@/strings/id'
import { applyPreset } from './applyPreset'
import { PRESETS } from './presets'
import styles from './Demo.module.css'

export function DemoPresets({ onApplied }: { onApplied?: () => void }) {
  const navigate = useNavigate()
  return (
    <ul className={styles.list}>
      {PRESETS.map((preset) => (
        <li key={preset}>
          <button
            type="button"
            className={styles.item}
            onClick={() => {
              applyPreset(preset)
              onApplied?.()
              navigate('/', { replace: true })
            }}
          >
            <span className={styles.text}>
              <span>{t.settings.presets[preset].name}</span>
              <span className={styles.detail}>{t.settings.presets[preset].detail}</span>
            </span>
            <Icon name="chevronRight" className={styles.chevron} />
          </button>
        </li>
      ))}
    </ul>
  )
}
