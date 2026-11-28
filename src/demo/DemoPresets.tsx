import { useNavigate } from 'react-router'
import { Icon } from '@/components/ui'
import { useAdmin } from '@/hooks/useAdmin'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { applyPreset } from './applyPreset'
import { PRESETS } from './presets'
import styles from './Demo.module.css'

export function DemoPresets({ onApplied }: { onApplied?: () => void }) {
  const navigate = useNavigate()
  const admin = useAdmin()
  return (
    <ul className={styles.list}>
      <li>
        <button
          type="button"
          className={cx(styles.item, styles.showcaseItem)}
          onClick={() => {
            onApplied?.()
            navigate('/demo/animasi')
          }}
        >
          <span className={styles.showcaseBadge} aria-hidden="true">
            <Icon name="star" size={18} />
          </span>
          <span className={styles.text}>
            <span>{t.settings.animShowcase}</span>
            <span className={styles.detail}>{t.settings.animShowcaseDetail}</span>
          </span>
          <Icon name="chevronRight" className={styles.chevron} />
        </button>
      </li>
      {PRESETS.map((preset) => (
        <li key={preset}>
          <button
            type="button"
            className={styles.item}
            onClick={() => {
              applyPreset(preset, admin)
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
